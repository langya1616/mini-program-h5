# 生产环境验证指南

## 一、验证业务域名 HTTPS 证书有效性

### 方法 1: 使用 OpenSSL 命令检查（推荐）

```bash
# 替换 your-domain.com 为您的实际域名
openssl s_client -connect your-domain.com:443 -servername your-domain.com < /dev/null 2>/dev/null | openssl x509 -noout -dates -subject -issuer
```

**预期输出示例：**
```
notBefore=Jan 15 00:00:00 2025 GMT
notAfter=Apr 15 23:59:59 2025 GMT
subject=CN = your-domain.com
issuer=C = US, O = Let's Encrypt, CN = R3
```

**检查要点：**
- ✅ `notAfter` 日期未过期
- ✅ `subject` 包含您的域名
- ✅ `issuer` 显示可信的证书颁发机构

### 方法 2: 使用 CURL 检查

```bash
# 检查 HTTPS 连接
curl -I -v https://your-domain.com/api/user/info 2>&1 | grep -E "SSL|TLS|certificate| expire"
```

### 方法 3: 在线工具检查

访问以下网站输入您的域名：
1. https://www.ssllabs.com/ssltest/ （最详细）
2. https://www.sslchecker.com/sslchecker

**检查要点：**
- ✅ 评分 A 或以上
- ✅ 证书链完整
- ✅ 支持 TLS 1.2+

### 方法 4: 浏览器检查

1. 用浏览器访问 `https://your-domain.com`
2. 点击地址栏的 🔒 图标
3. 查看证书详情：
   - 证书有效期
   - 颁发机构
   - 域名匹配

---

## 二、验证生产环境数据库连接

### 步骤 1: 确认数据库连接字符串

检查生产环境配置（通常是服务器上的环境变量）：

```bash
# SSH 登录到生产服务器后执行
echo $SUPABASE_URL
```

**预期格式：**
```
postgresql://username:password@host:port/database?sslmode=require
```

### 步骤 2: 使用 psql 命令测试连接

```bash
# 使用环境变量中的连接字符串测试
psql "$SUPABASE_URL" -c "SELECT version();"
```

**预期输出：**
```
                           version                            
--------------------------------------------------------------
 PostgreSQL 15.x on x86_64-pc-linux-gnu, compiled by gcc ...
(1 row)
```

### 步骤 3: 测试后端 API 连通性

```bash
# 测试后端服务是否能正常响应
curl -X GET https://your-domain.com/api/user/info \
  -H "Authorization: test-token" \
  -v 2>&1 | grep -E "HTTP|Connected|SSL"
```

**预期输出：**
```
Connected to your-domain.com (xxx.xxx.xxx.xxx) port 443 (#0)
HTTP/1.1 401 Unauthorized  # 401 是正常的，说明服务在运行
```

### 步骤 4: 检查后端服务日志

```bash
# SSH 登录生产服务器后查看日志
tail -f /var/log/your-app/error.log
# 或者
docker logs your-backend-container
```

**检查要点：**
- ✅ 无数据库连接错误
- ✅ 无连接超时错误
- ✅ 接口响应正常

---

## 三、微信小程序后台配置检查

### 1. 登录微信公众平台
访问：https://mp.weixin.qq.com

### 2. 配置服务器域名
进入：开发 → 开发设置 → 服务器域名

**需要配置的域名：**
```
request合法域名: https://your-domain.com
socket合法域名: wss://your-domain.com  (如使用 WebSocket)
uploadFile合法域名: https://your-domain.com
downloadFile合法域名: https://your-domain.com
```

### 3. 配置业务域名（如使用 webview）
进入：开发 → 开发设置 → 业务域名

添加：
```
https://your-domain.com
```

### 4. 下载校验文件
- 微信会提供一个校验文件（如 `xxx.txt`）
- 需要将此文件放到域名的根目录下
- 确保可以通过 `https://your-domain.com/xxx.txt` 访问

---

## 四、完整验证脚本

创建一个检查脚本 `verify-production.sh`：

```bash
#!/bin/bash

DOMAIN="your-domain.com"  # 替换为您的域名
DB_URL="$SUPABASE_URL"     # 从环境变量获取

echo "=========================================="
echo "🚀 生产环境验证开始"
echo "=========================================="

# 1. 检查 HTTPS 证书
echo ""
echo "📋 1. 检查 HTTPS 证书..."
echo | openssl s_client -connect $DOMAIN:443 -servername $DOMAIN 2>/dev/null | openssl x509 -noout -dates
if [ $? -eq 0 ]; then
    echo "✅ HTTPS 证书有效"
else
    echo "❌ HTTPS 证书检查失败"
fi

# 2. 检查域名可访问性
echo ""
echo "📋 2. 检查域名可访问性..."
HTTP_CODE=$(curl -s -o /dev/null -w "%{http_code}" https://$DOMAIN/api/user/info)
if [ "$HTTP_CODE" = "401" ] || [ "$HTTP_CODE" = "200" ]; then
    echo "✅ 后端服务可访问 (HTTP $HTTP_CODE)"
else
    echo "⚠️ 后端服务返回 HTTP $HTTP_CODE"
fi

# 3. 检查数据库连接
echo ""
echo "📋 3. 检查数据库连接..."
psql "$DB_URL" -c "SELECT 1;" > /dev/null 2>&1
if [ $? -eq 0 ]; then
    echo "✅ 数据库连接正常"
else
    echo "❌ 数据库连接失败"
fi

# 4. 检查响应时间
echo ""
echo "📋 4. 检查接口响应时间..."
RESPONSE_TIME=$(curl -s -o /dev/null -w "%{time_total}" https://$DOMAIN/api/user/info)
echo "接口响应时间: ${RESPONSE_TIME}s"
if (( $(echo "$RESPONSE_TIME < 2.0" | bc -l) )); then
    echo "✅ 响应时间正常"
else
    echo "⚠️ 响应时间较慢"
fi

echo ""
echo "=========================================="
echo "🎯 验证完成"
echo "=========================================="
```

---

## 五、常见问题排查

### 问题 1: 证书过期
```bash
# 查看证书过期时间
echo | openssl s_client -connect your-domain.com:443 2>/dev/null | openssl x509 -noout -enddate
```
**解决方案：** 重新申请证书并部署

### 问题 2: 数据库连接失败
```bash
# 检查数据库连接字符串格式
echo $SUPABASE_URL | grep -E "^postgresql://.+:.+@.+:.+/.*$"
```
**解决方案：** 检查环境变量配置，确认用户名密码正确

### 问题 3: 域名无法访问
```bash
# 检查 DNS 解析
nslookup your-domain.com
# 检查端口连通性
telnet your-domain.com 443
```
**解决方案：** 检查 DNS 解析、服务器防火墙、服务状态

---

## 六、验证完成后

确认以下事项后，即可提交小程序审核：

- [ ] HTTPS 证书未过期
- [ ] 域名可正常访问
- [ ] 数据库连接正常
- [ ] 服务器域名已在公众平台配置
- [ ] 业务域名已配置（如需要）
- [ ] 域名校验文件已上传

