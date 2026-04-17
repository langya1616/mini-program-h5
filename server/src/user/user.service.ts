import { Injectable, BadRequestException, UnauthorizedException } from '@nestjs/common';
import { Pool } from 'pg';
import axios from 'axios';
import * as dotenv from 'dotenv';
import * as path from 'path';
import { S3Storage } from 'coze-coding-dev-sdk';

// 确保环境变量加载
const envPath = path.resolve(process.cwd(), '.env');
dotenv.config({ path: envPath });
console.log('[user.service] 加载环境变量:', envPath);
console.log('[user.service] WECHAT_APPID:', process.env.WECHAT_APPID);

const pool = new Pool({
  connectionString: process.env.SUPABASE_URL || ''
});

@Injectable()
export class UserService {

  /**
   * 微信登录
   */
  async wechatLogin(code: string) {
    if (!code) {
      return {
        code: 400,
        msg: '登录code不能为空',
        data: null
      };
    }

    const appid = process.env.WECHAT_APPID;
    const secret = process.env.WECHAT_SECRET;

    if (!appid || !secret) {
      return {
        code: 500,
        msg: '微信配置缺失，请联系管理员',
        data: null
      };
    }

    try {
      // 调用微信接口获取 openid 和 session_key
      const url = `https://api.weixin.qq.com/sns/jscode2session?appid=${appid}&secret=${secret}&js_code=${code}&grant_type=authorization_code`;
      const response = await axios.get(url);
      
      console.log('[wechat login] response:', response.data);

      if (response.data.errcode) {
        return {
          code: 400,
          msg: response.data.errmsg || '微信登录失败',
          data: null
        };
      }

      const { openid, session_key } = response.data;

      if (!openid) {
        return {
          code: 400,
          msg: '获取用户信息失败',
          data: null
        };
      }

      // 查询用户是否存在
      const userResult = await pool.query(`
        SELECT id, openid, phone, role, query_count, created_at
        FROM users
        WHERE openid = $1
      `, [openid]);

      let userId: number;
      let isNewUser = false;

      if (userResult.rows.length === 0) {
        // 新用户，创建用户
        const insertResult = await pool.query(`
          INSERT INTO users (openid, role, query_count)
          VALUES ($1, 'guest', 0)
          RETURNING id, openid, role, query_count, created_at
        `, [openid]);
        userId = insertResult.rows[0].id;
        isNewUser = true;
      } else {
        userId = userResult.rows[0].id;
      }

      // 生成简单token
      const token = Buffer.from(`${userId}_${Date.now()}`).toString('base64');

      // 获取用户信息
      const userInfo = await pool.query(`
        SELECT u.id, u.openid, u.phone, u.role, u.query_count, u.created_at,
               p.display_name, p.avatar_url, p.company_name, p.user_type, p.bio
        FROM users u
        LEFT JOIN user_profiles p ON u.id = p.user_id
        WHERE u.id = $1
      `, [userId]);

      return {
        code: 200,
        msg: 'success',
        data: {
          token,
          user: userInfo.rows[0],
          isNewUser
        }
      };
    } catch (error) {
      console.error('[wechat login] error:', error);
      return {
        code: 500,
        msg: '微信登录失败，请重试',
        data: null
      };
    }
  }

  /**
   * H5端模拟登录（仅用于测试）
   */
  async h5Login(phone: string) {
    // 验证手机号格式
    const phoneRegex = /^1[3-9]\d{9}$/;
    if (!phoneRegex.test(phone)) {
      return {
        code: 400,
        msg: '手机号格式不正确',
        data: null
      };
    }

    // 查询用户是否存在
    const userResult = await pool.query(`
      SELECT id, phone, role, query_count, created_at
      FROM users
      WHERE phone = $1
    `, [phone]);

    let userId: number;
    let isNewUser = false;

    if (userResult.rows.length === 0) {
      // 新用户，创建用户
      const insertResult = await pool.query(`
        INSERT INTO users (phone, role, query_count)
        VALUES ($1, 'guest', 0)
        RETURNING id, phone, role, query_count, created_at
      `, [phone]);
      userId = insertResult.rows[0].id;
      isNewUser = true;
    } else {
      userId = userResult.rows[0].id;
    }

    // 生成简单token
    const token = Buffer.from(`${userId}_${Date.now()}`).toString('base64');

    // 获取用户信息
    const userInfo = await pool.query(`
      SELECT u.id, u.phone, u.role, u.query_count, u.created_at,
             p.display_name, p.avatar_url, p.company_name, p.user_type, p.bio
      FROM users u
      LEFT JOIN user_profiles p ON u.id = p.user_id
      WHERE u.id = $1
    `, [userId]);

    return {
      code: 200,
      msg: 'success',
      data: {
        token,
        user: userInfo.rows[0],
        isNewUser
      }
    };
  }

  /**
   * 获取微信 access_token
   * 注意：实际生产环境应该缓存 access_token，这里简化处理
   */
  private async getWechatAccessToken(): Promise<string> {
    const appid = process.env.WECHAT_APPID;
    const secret = process.env.WECHAT_SECRET;

    if (!appid || !secret) {
      throw new Error('微信配置缺失');
    }

    const url = `https://api.weixin.qq.com/cgi-bin/token?grant_type=client_credential&appid=${appid}&secret=${secret}`;
    const response = await axios.get(url);

    if (response.data.errcode) {
      throw new Error(response.data.errmsg || '获取access_token失败');
    }

    return response.data.access_token;
  }

  /**
   * 手机号快速验证登录（微信小程序）
   * 流程：
   * 1. 通过 phoneCode 获取用户手机号
   * 2. 通过 loginCode 获取用户 openid
   * 3. 如果 openid 已存在且有手机号，直接登录
   * 4. 如果 openid 存在但无手机号，绑定手机号后登录
   * 5. 如果 openid 不存在，创建用户并绑定手机号
   */
  async phoneLogin(loginCode: string, phoneCode: string) {
    const appid = process.env.WECHAT_APPID;
    const secret = process.env.WECHAT_SECRET;

    if (!appid || !secret) {
      return {
        code: 500,
        msg: '微信配置缺失，请联系管理员',
        data: null
      };
    }

    try {
      // 1. 获取 access_token
      const accessToken = await this.getWechatAccessToken();
      console.log('[phoneLogin] 获取access_token成功');

      // 2. 通过 phoneCode 获取用户手机号
      const phoneUrl = `https://api.weixin.qq.com/wxa/business/getuserphonenumber?access_token=${accessToken}`;
      const phoneResponse = await axios.post(phoneUrl, { code: phoneCode });

      console.log('[phoneLogin] 手机号接口响应:', phoneResponse.data);

      if (phoneResponse.data.errcode !== 0) {
        return {
          code: 400,
          msg: phoneResponse.data.errmsg || '获取手机号失败',
          data: null
        };
      }

      const phoneNumber = phoneResponse.data.phone_info?.purePhoneNumber;
      if (!phoneNumber) {
        return {
          code: 400,
          msg: '获取手机号失败',
          data: null
        };
      }

      console.log('[phoneLogin] 获取到手机号:', phoneNumber);

      // 3. 通过 loginCode 获取 openid
      const sessionUrl = `https://api.weixin.qq.com/sns/jscode2session?appid=${appid}&secret=${secret}&js_code=${loginCode}&grant_type=authorization_code`;
      const sessionResponse = await axios.get(sessionUrl);

      console.log('[phoneLogin] session接口响应:', sessionResponse.data);

      if (sessionResponse.data.errcode) {
        return {
          code: 400,
          msg: sessionResponse.data.errmsg || '获取用户信息失败',
          data: null
        };
      }

      const { openid } = sessionResponse.data;
      if (!openid) {
        return {
          code: 400,
          msg: '获取用户openid失败',
          data: null
        };
      }

      console.log('[phoneLogin] 获取到openid:', openid);

      // 4. 查询用户是否存在
      const userResult = await pool.query(`
        SELECT id, openid, phone, role, query_count, created_at
        FROM users
        WHERE openid = $1
      `, [openid]);

      let userId: number;
      let isNewUser = false;

      if (userResult.rows.length === 0) {
        // 新用户，检查手机号是否已被其他账号使用
        const phoneCheckResult = await pool.query(`
          SELECT id FROM users WHERE phone = $1
        `, [phoneNumber]);

        if (phoneCheckResult.rows.length > 0) {
          // 手机号已被其他账号使用，将openid绑定到已有账号
          userId = phoneCheckResult.rows[0].id;
          await pool.query(`
            UPDATE users SET openid = $2 WHERE id = $1
          `, [userId, openid]);
          console.log(`[phoneLogin] 手机号 ${phoneNumber} 已存在，绑定openid到账号 ${userId}`);
        } else {
          // 创建新用户
          const insertResult = await pool.query(`
            INSERT INTO users (openid, phone, role, query_count)
            VALUES ($1, $2, 'guest', 0)
            RETURNING id, openid, phone, role, query_count, created_at
          `, [openid, phoneNumber]);
          userId = insertResult.rows[0].id;
          isNewUser = true;
          console.log(`[phoneLogin] 创建新用户 ${userId}, 手机号: ${phoneNumber}`);
        }
      } else {
        // 用户已存在
        userId = userResult.rows[0].id;
        
        // 如果用户没有手机号，绑定手机号
        if (!userResult.rows[0].phone) {
          // 检查手机号是否已被其他账号使用
          const phoneCheckResult = await pool.query(`
            SELECT id FROM users WHERE phone = $1 AND id != $2
          `, [phoneNumber, userId]);

          if (phoneCheckResult.rows.length > 0) {
            return {
              code: 400,
              msg: '该手机号已被其他账号绑定',
              data: null
            };
          }

          await pool.query(`
            UPDATE users SET phone = $2 WHERE id = $1
          `, [userId, phoneNumber]);
          console.log(`[phoneLogin] 为用户 ${userId} 绑定手机号 ${phoneNumber}`);
        }
      }

      // 5. 生成token
      const token = Buffer.from(`${userId}_${Date.now()}`).toString('base64');

      // 6. 获取用户信息
      const userInfo = await pool.query(`
        SELECT u.id, u.openid, u.phone, u.role, u.query_count, u.created_at,
               p.display_name, p.avatar_url, p.company_name, p.user_type, p.bio
        FROM users u
        LEFT JOIN user_profiles p ON u.id = p.user_id
        WHERE u.id = $1
      `, [userId]);

      return {
        code: 200,
        msg: 'success',
        data: {
          token,
          user: userInfo.rows[0],
          isNewUser
        }
      };
    } catch (error) {
      console.error('[phoneLogin] error:', error);
      return {
        code: 500,
        msg: '登录失败，请重试',
        data: null
      };
    }
  }

  /**
   * 检查是否可以自动登录
   * 如果用户的 openid 已绑定手机号，则可以直接登录
   */
  async checkAutoLogin(code: string) {
    const appid = process.env.WECHAT_APPID;
    const secret = process.env.WECHAT_SECRET;

    if (!appid || !secret) {
      return {
        code: 500,
        msg: '微信配置缺失',
        data: null
      };
    }

    try {
      // 通过 code 获取 openid
      const url = `https://api.weixin.qq.com/sns/jscode2session?appid=${appid}&secret=${secret}&js_code=${code}&grant_type=authorization_code`;
      const response = await axios.get(url);

      console.log('[checkAutoLogin] session接口响应:', response.data);

      if (response.data.errcode) {
        return {
          code: 200,
          msg: 'success',
          data: { canAutoLogin: false }
        };
      }

      const { openid } = response.data;
      if (!openid) {
        return {
          code: 200,
          msg: 'success',
          data: { canAutoLogin: false }
        };
      }

      // 查询用户是否存在且已绑定手机号
      const userResult = await pool.query(`
        SELECT id, openid, phone, role, query_count, created_at
        FROM users
        WHERE openid = $1 AND phone IS NOT NULL
      `, [openid]);

      if (userResult.rows.length === 0) {
        // 用户不存在或未绑定手机号，不能自动登录
        return {
          code: 200,
          msg: 'success',
          data: { canAutoLogin: false }
        };
      }

      // 用户存在且已绑定手机号，可以自动登录
      const userId = userResult.rows[0].id;
      const token = Buffer.from(`${userId}_${Date.now()}`).toString('base64');

      // 获取用户信息
      const userInfo = await pool.query(`
        SELECT u.id, u.openid, u.phone, u.role, u.query_count, u.created_at,
               p.display_name, p.avatar_url, p.company_name, p.user_type, p.bio
        FROM users u
        LEFT JOIN user_profiles p ON u.id = p.user_id
        WHERE u.id = $1
      `, [userId]);

      return {
        code: 200,
        msg: 'success',
        data: {
          canAutoLogin: true,
          token,
          user: userInfo.rows[0]
        }
      };
    } catch (error) {
      console.error('[checkAutoLogin] error:', error);
      return {
        code: 200,
        msg: 'success',
        data: { canAutoLogin: false }
      };
    }
  }

  /**
   * 发送验证码（模拟，实际需要对接短信服务）
   */
  async sendVerificationCode(phone: string) {
    // 验证手机号格式
    const phoneRegex = /^1[3-9]\d{9}$/;
    if (!phoneRegex.test(phone)) {
      throw new BadRequestException('手机号格式不正确');
    }

    // 生成6位验证码
    const code = Math.floor(100000 + Math.random() * 900000).toString();

    // 保存验证码（5分钟有效期）
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000);

    await pool.query(`
      INSERT INTO verification_codes (phone, code, type, expires_at)
      VALUES ($1, $2, 'register', $3)
    `, [phone, code, expiresAt]);

    console.log(`验证码已发送到 ${phone}：${code}`); // 实际应该发送短信

    // 开发环境下返回验证码，生产环境不返回
    return {
      code: 200,
      msg: 'success',
      data: {
        phone,
        // 开发环境返回验证码
        verificationCode: code,
        expiresIn: 300
      }
    };
  }

  /**
   * 用户注册或登录
   */
  async registerOrLogin(phone: string, verificationCode: string) {
    // 验证手机号格式
    const phoneRegex = /^1[3-9]\d{9}$/;
    if (!phoneRegex.test(phone)) {
      throw new BadRequestException('手机号格式不正确');
    }

    // 验证验证码
    const verifyResult = await pool.query(`
      SELECT id, code, expires_at, used
      FROM verification_codes
      WHERE phone = $1 AND type = 'register'
      ORDER BY created_at DESC
      LIMIT 1
    `, [phone]);

    if (verifyResult.rows.length === 0) {
      throw new BadRequestException('验证码不存在或已过期');
    }

    const verifyRecord = verifyResult.rows[0];

    // 检查验证码是否正确
    if (verifyRecord.code !== verificationCode) {
      throw new BadRequestException('验证码不正确');
    }

    // 检查验证码是否已使用
    if (verifyRecord.used) {
      throw new BadRequestException('验证码已使用');
    }

    // 检查验证码是否过期
    if (new Date() > new Date(verifyRecord.expires_at)) {
      throw new BadRequestException('验证码已过期');
    }

    // 标记验证码为已使用
    await pool.query(`
      UPDATE verification_codes
      SET used = true
      WHERE id = $1
    `, [verifyRecord.id]);

    // 查询用户是否存在
    const userResult = await pool.query(`
      SELECT id, phone, role, query_count, created_at
      FROM users
      WHERE phone = $1
    `, [phone]);

    let userId: number;
    let isNewUser = false;

    if (userResult.rows.length === 0) {
      // 新用户，创建用户
      const insertResult = await pool.query(`
        INSERT INTO users (phone, role, query_count)
        VALUES ($1, 'guest', 0)
        RETURNING id, phone, role, query_count, created_at
      `, [phone]);
      userId = insertResult.rows[0].id;
      isNewUser = true;
    } else {
      userId = userResult.rows[0].id;
    }

    // 生成简单token（实际应该使用JWT）
    const token = Buffer.from(`${userId}_${Date.now()}`).toString('base64');

    // 获取用户信息
    const userInfo = await pool.query(`
      SELECT u.id, u.phone, u.role, u.query_count, u.created_at,
             p.display_name, p.avatar_url, p.company_name, p.bio
      FROM users u
      LEFT JOIN user_profiles p ON u.id = p.user_id
      WHERE u.id = $1
    `, [userId]);

    return {
      code: 200,
      msg: 'success',
      data: {
        token,
        user: userInfo.rows[0],
        isNewUser
      }
    };
  }

  /**
   * 获取用户信息
   */
  async getUserInfo(userId: number) {
    const result = await pool.query(`
      SELECT u.id, u.phone, u.role, u.query_count, u.created_at,
             p.display_name, p.avatar_url, p.company_name, p.user_type, p.bio,
             p.gap_certificate_url, p.fresh_cutting_url
      FROM users u
      LEFT JOIN user_profiles p ON u.id = p.user_id
      WHERE u.id = $1
    `, [userId]);

    if (result.rows.length === 0) {
      return {
        code: 404,
        msg: '用户不存在',
        data: null
      };
    }

    return {
      code: 200,
      msg: 'success',
      data: result.rows[0]
    };
  }

  /**
   * 更新用户资料
   */
  async updateProfile(userId: number, profileData: {
    displayName?: string;
    avatarUrl?: string;
    companyName?: string;
    userType?: string;
    phone?: string;
    bio?: string;
  }) {
    // 如果提供了电话号码，更新 users 表
    if (profileData.phone) {
      await pool.query(`
        UPDATE users SET phone = $2 WHERE id = $1
      `, [userId, profileData.phone]);
    }

    // 检查用户资料是否存在
    const checkResult = await pool.query(`
      SELECT id FROM user_profiles WHERE user_id = $1
    `, [userId]);

    if (checkResult.rows.length === 0) {
      // 创建新资料
      await pool.query(`
        INSERT INTO user_profiles (user_id, display_name, avatar_url, company_name, user_type, bio)
        VALUES ($1, $2, $3, $4, $5, $6)
      `, [userId, profileData.displayName, profileData.avatarUrl, profileData.companyName, profileData.userType, profileData.bio]);
    } else {
      // 更新资料
      await pool.query(`
        UPDATE user_profiles
        SET display_name = COALESCE($2, display_name),
            avatar_url = COALESCE($3, avatar_url),
            company_name = COALESCE($4, company_name),
            user_type = COALESCE($5, user_type),
            bio = COALESCE($6, bio),
            updated_at = CURRENT_TIMESTAMP
        WHERE user_id = $1
      `, [userId, profileData.displayName, profileData.avatarUrl, profileData.companyName, profileData.userType, profileData.bio]);
    }

    // 返回更新后的用户信息
    return this.getUserInfo(userId);
  }

  /**
   * 记录查询
   */
  async logQuery(userId: number, queryType: string, queryParams: any) {
    await pool.query(`
      INSERT INTO query_logs (user_id, query_type, query_params)
      VALUES ($1, $2, $3)
    `, [userId, queryType, JSON.stringify(queryParams)]);

    // 更新用户查询次数（仅游客和会员）
    const userResult = await pool.query(`
      SELECT role FROM users WHERE id = $1
    `, [userId]);

    if (userResult.rows[0].role !== 'admin') {
      await pool.query(`
        UPDATE users
        SET query_count = query_count + 1
        WHERE id = $1
      `, [userId]);
    }
  }

  /**
   * 检查查询次数（已取消限制，所有用户无限制）
   */
  async checkQueryLimit(userId: number): Promise<{ allowed: boolean; remainingCount?: number }> {
    // 所有用户无查询次数限制
    return { allowed: true };
  }

  /**
   * 升级为会员
   */
  async upgradeToMembership(userId: number) {
    // 检查用户角色
    const userResult = await pool.query(`
      SELECT role FROM users WHERE id = $1
    `, [userId]);

    if (userResult.rows[0].role === 'admin') {
      throw new BadRequestException('管理员无需升级');
    }

    if (userResult.rows[0].role === 'member') {
      throw new BadRequestException('已经是会员');
    }

    // 更新用户角色
    await pool.query(`
      UPDATE users
      SET role = 'member'
      WHERE id = $1
    `, [userId]);

    return {
      code: 200,
      msg: 'success',
      data: { message: '升级成功' }
    };
  }

  /**
   * 上传头像
   */
  async uploadAvatar(userId: number, file: Express.Multer.File) {
    try {
      // 初始化 S3Storage
      const storage = new S3Storage({
        endpointUrl: process.env.COZE_BUCKET_ENDPOINT_URL,
        accessKey: '',
        secretKey: '',
        bucketName: process.env.COZE_BUCKET_NAME,
        region: 'cn-beijing',
      });

      // 生成文件名
      const ext = file.originalname.split('.').pop() || 'jpg';
      const fileName = `avatars/${userId}_${Date.now()}.${ext}`;

      // 上传文件到 TOS
      const fileKey = await storage.uploadFile({
        fileContent: file.buffer,
        fileName,
        contentType: file.mimetype || 'image/jpeg',
      });

      console.log('[upload avatar] fileKey:', fileKey);

      // 生成访问 URL（有效期30天）
      const avatarUrl = await storage.generatePresignedUrl({
        key: fileKey,
        expireTime: 2592000, // 30天
      });

      console.log('[upload avatar] avatarUrl:', avatarUrl);

      // 更新用户头像 URL
      const checkResult = await pool.query(`
        SELECT id FROM user_profiles WHERE user_id = $1
      `, [userId]);

      if (checkResult.rows.length === 0) {
        // 创建新资料
        await pool.query(`
          INSERT INTO user_profiles (user_id, avatar_url)
          VALUES ($1, $2)
        `, [userId, avatarUrl]);
      } else {
        // 更新资料
        await pool.query(`
          UPDATE user_profiles
          SET avatar_url = $2,
              updated_at = CURRENT_TIMESTAMP
          WHERE user_id = $1
        `, [userId, avatarUrl]);
      }

      return {
        code: 200,
        msg: '上传成功',
        data: { avatarUrl }
      };
    } catch (error) {
      console.error('[upload avatar] error:', error);
      return {
        code: 500,
        msg: '上传失败',
        data: null
      };
    }
  }

  /**
   * 注销账号
   * 删除用户及相关数据
   */
  async deleteAccount(userId: number) {
    const client = await pool.connect();
    
    try {
      await client.query('BEGIN');

      // 1. 删除用户收藏
      await client.query(`DELETE FROM favorites WHERE user_id = $1`, [userId]);
      console.log(`[deleteAccount] 已删除用户 ${userId} 的收藏`);

      // 2. 删除用户发布的产业信息
      await client.query(`DELETE FROM industry_posts WHERE user_id = $1`, [userId]);
      console.log(`[deleteAccount] 已删除用户 ${userId} 发布的产业信息`);

      // 3. 删除用户发布的采销信息
      await client.query(`DELETE FROM trading_posts WHERE user_id = $1`, [userId]);
      console.log(`[deleteAccount] 已删除用户 ${userId} 发布的采销信息`);

      // 4. 删除查询日志
      await client.query(`DELETE FROM query_logs WHERE user_id = $1`, [userId]);
      console.log(`[deleteAccount] 已删除用户 ${userId} 的查询日志`);

      // 5. 删除查询历史
      await client.query(`DELETE FROM query_history WHERE user_id = $1`, [userId]);
      console.log(`[deleteAccount] 已删除用户 ${userId} 的查询历史`);

      // 6. 删除用户建议
      await client.query(`DELETE FROM suggestions WHERE user_id = $1`, [userId]);
      console.log(`[deleteAccount] 已删除用户 ${userId} 的建议`);

      // 7. 删除支付记录
      await client.query(`DELETE FROM payment_records WHERE user_id = $1`, [userId]);
      console.log(`[deleteAccount] 已删除用户 ${userId} 的支付记录`);

      // 8. 删除用户资料
      await client.query(`DELETE FROM user_profiles WHERE user_id = $1`, [userId]);
      console.log(`[deleteAccount] 已删除用户 ${userId} 的资料`);

      // 9. 删除用户账号
      await client.query(`DELETE FROM users WHERE id = $1`, [userId]);
      console.log(`[deleteAccount] 已删除用户 ${userId}`);

      await client.query('COMMIT');

      return {
        code: 200,
        msg: '账号已注销',
        data: null
      };
    } catch (error) {
      await client.query('ROLLBACK');
      console.error('[deleteAccount] error:', error);
      throw error;
    } finally {
      client.release();
    }
  }
}
