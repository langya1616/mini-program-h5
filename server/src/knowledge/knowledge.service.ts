import { Injectable } from '@nestjs/common';
import { Pool } from 'pg';

@Injectable()
export class KnowledgeService {
  private pool: Pool;

  constructor() {
    this.pool = new Pool({
      connectionString: process.env.DATABASE_URL,
      ssl: {
        rejectUnauthorized: false
      }
    });
  }

  // 获取知识库更新日期
  async getUpdateDate(): Promise<string> {
    try {
      // 从数据库中获取最新的更新日期
      const result = await this.pool.query(`
        SELECT update_date FROM knowledge_updates 
        ORDER BY update_date DESC 
        LIMIT 1
      `);

      if (result.rows.length > 0) {
        const date = new Date(result.rows[0].update_date);
        return this.formatDate(date);
      }

      // 如果没有记录，返回默认日期
      return '2025年3月15日';
    } catch (error) {
      console.error('获取知识库更新日期失败:', error);
      // 表不存在时返回默认日期
      return '2025年3月15日';
    }
  }

  // 设置知识库更新日期（上传文件时调用）
  async setUpdateDate(description?: string): Promise<string> {
    try {
      await this.pool.query(`
        INSERT INTO knowledge_updates (update_date, description) 
        VALUES (CURRENT_TIMESTAMP, $1)
      `, [description || '知识库更新']);

      return await this.getUpdateDate();
    } catch (error) {
      console.error('设置知识库更新日期失败:', error);
      return this.formatDate(new Date());
    }
  }

  // 获取各分类数量
  async getCategoryCounts(): Promise<Record<string, number>> {
    try {
      // 查询大V观点数量
      const opinionResult = await this.pool.query('SELECT COUNT(*) as count FROM expert_articles');
      const opinionCount = parseInt(opinionResult.rows[0]?.count || '0');

      // 查询活动学习数量
      const activityResult = await this.pool.query('SELECT COUNT(*) as count FROM activities');
      const activityCount = parseInt(activityResult.rows[0]?.count || '0');

      // 查询专家授课数量
      const expertResult = await this.pool.query('SELECT COUNT(*) as count FROM expert_courses');
      const expertCount = parseInt(expertResult.rows[0]?.count || '0');

      // 查询技术资料数量
      const techResult = await this.pool.query('SELECT COUNT(*) as count FROM tech_documents WHERE status = $1', ['active']);
      const techCount = parseInt(techResult.rows[0]?.count || '0');

      return {
        policy: 87,
        expert: expertCount,
        opinion: opinionCount,
        activity: activityCount,
        tech: techCount
      };
    } catch (error) {
      console.error('获取分类数量失败:', error);
      return {
        policy: 87,
        expert: 0,
        opinion: 0,
        activity: 0,
        tech: 0
      };
    }
  }

  // 获取技术资料列表
  async getTechDocuments(): Promise<any[]> {
    try {
      const result = await this.pool.query(`
        SELECT 
          id,
          title,
          description,
          file_name as "fileName",
          file_size as "fileSize",
          file_type as "fileType",
          download_count as "downloadCount",
          created_at as "createdAt"
        FROM tech_documents
        WHERE status = 'active'
        ORDER BY created_at DESC
      `);

      return result.rows.map(row => ({
        ...row,
        // 使用文件代理接口
        fileUrl: `/api/files/${encodeURIComponent(row.fileName)}`,
        createdAt: this.formatDate(new Date(row.createdAt))
      }));
    } catch (error) {
      console.error('获取技术资料失败:', error);
      // 表不存在时返回空数组
      return [];
    }
  }

  // 格式化日期为中文格式
  private formatDate(date: Date): string {
    const year = date.getFullYear();
    const month = date.getMonth() + 1;
    const day = date.getDate();
    return `${year}年${month}月${day}日`;
  }

  // 验证token并返回用户ID
  async verifyToken(token: string): Promise<number | null> {
    try {
      // token 格式: base64(userId_timestamp)
      const decoded = Buffer.from(token, 'base64').toString('utf-8');
      const userId = parseInt(decoded.split('_')[0]);
      
      if (isNaN(userId)) {
        return null;
      }
      
      // 验证用户是否存在
      const result = await this.pool.query('SELECT id FROM users WHERE id = $1', [userId]);
      if (result.rows.length === 0) {
        return null;
      }
      
      return userId;
    } catch (error) {
      console.error('Token验证失败:', error);
      return null;
    }
  }

  // 检查是否为管理员
  async isAdmin(userId: number): Promise<boolean> {
    const result = await this.pool.query('SELECT role FROM users WHERE id = $1', [userId]);
    return result.rows.length > 0 && result.rows[0].role === 'admin';
  }

  // 提交分享内容
  async submitShare(userId: number, data: {
    type: 'file' | 'link';
    category: 'courseware' | 'tech';
    title: string;
    description: string;
    fileName?: string;
    fileUrl?: string;
    linkUrl?: string;
  }): Promise<void> {
    await this.pool.query(`
      INSERT INTO knowledge_shares (user_id, type, category, title, description, file_name, file_url, link_url)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
    `, [
      userId,
      data.type,
      data.category,
      data.title,
      data.description,
      data.fileName || null,
      data.fileUrl || null,
      data.linkUrl || null
    ]);
  }

  // 获取用户分享列表
  async getUserShares(userId: number): Promise<any[]> {
    const result = await this.pool.query(`
      SELECT 
        id,
        type,
        category,
        title,
        description,
        file_name as "fileName",
        file_url as "fileUrl",
        link_url as "linkUrl",
        status,
        reject_reason as "rejectReason",
        created_at as "createdAt"
      FROM knowledge_shares
      WHERE user_id = $1
      ORDER BY created_at DESC
    `, [userId]);

    return result.rows.map(row => ({
      ...row,
      createdAt: this.formatDate(new Date(row.createdAt))
    }));
  }

  // 获取所有知识库内容（管理员）- 合并所有知识库表
  // 只显示有效内容，排除已删除的
  async getAllShares(): Promise<any[]> {
    const allItems: any[] = [];

    // 1. 获取技术资料（排除政策法规）
    const techResult = await this.pool.query(`
      SELECT 
        id,
        title,
        description,
        file_url as "fileUrl",
        file_name as "fileName",
        status,
        category,
        created_at as "createdAt"
      FROM tech_documents
      WHERE status != 'deleted' AND (category IS NULL OR category = 'tech' OR category != 'policy')
      ORDER BY created_at DESC
    `);
    techResult.rows.forEach(row => {
      allItems.push({
        id: `tech_${row.id}`,
        originalId: row.id,
        type: 'file',
        category: 'tech',
        categoryLabel: '技术资料',
        title: row.title,
        description: row.description,
        fileUrl: row.fileUrl,
        fileName: row.fileName,
        status: row.status || 'active',
        createdAt: this.formatDate(new Date(row.createdAt)),
        userName: '系统导入',
        sourceTable: 'tech_documents'
      });
    });

    // 2. 获取专家课程
    const coursesResult = await this.pool.query(`
      SELECT 
        id,
        title,
        description,
        video_url as "videoUrl",
        author,
        views,
        created_at as "createdAt"
      FROM expert_courses
      ORDER BY created_at DESC
    `);
    coursesResult.rows.forEach(row => {
      allItems.push({
        id: `course_${row.id}`,
        originalId: row.id,
        type: 'course',
        category: 'courseware',
        categoryLabel: '专家课程',
        title: row.title,
        description: row.description,
        videoUrl: row.videoUrl,
        author: row.author,
        views: row.views,
        status: 'active',
        createdAt: this.formatDate(new Date(row.createdAt)),
        userName: row.author || '专家',
        sourceTable: 'expert_courses'
      });
    });

    // 3. 获取专家文章（大V观点）
    const articlesResult = await this.pool.query(`
      SELECT 
        id,
        title,
        author,
        url,
        source,
        created_at as "createdAt"
      FROM expert_articles
      ORDER BY created_at DESC
    `);
    articlesResult.rows.forEach(row => {
      allItems.push({
        id: `article_${row.id}`,
        originalId: row.id,
        type: 'article',
        category: 'article',
        categoryLabel: '大V观点',
        title: row.title,
        description: row.url,
        author: row.author,
        source: row.source,
        status: 'active',
        createdAt: this.formatDate(new Date(row.createdAt)),
        userName: row.author || '专家',
        sourceTable: 'expert_articles'
      });
    });

    // 4. 获取展会活动
    const activitiesResult = await this.pool.query(`
      SELECT 
        id,
        title,
        image_url as "imageUrl",
        link_url as "linkUrl",
        description,
        date,
        location,
        created_at as "createdAt"
      FROM activities
      ORDER BY created_at DESC
    `);
    activitiesResult.rows.forEach(row => {
      allItems.push({
        id: `activity_${row.id}`,
        originalId: row.id,
        type: 'activity',
        category: 'activity',
        categoryLabel: '展会活动',
        title: row.title,
        description: row.description || row.linkUrl,
        imageUrl: row.imageUrl,
        linkUrl: row.linkUrl,
        date: row.date,
        location: row.location,
        status: 'active',
        createdAt: this.formatDate(new Date(row.createdAt)),
        userName: '系统发布',
        sourceTable: 'activities'
      });
    });

    // 5. 获取政策法规（使用静态数据）
    // 政策法规数据从前端静态配置同步
    const policyFiles = [
      { id: '1', name: '2022.3.17新版GAP公告', date: '2022-03-17', filename: '2022.3.17新版GAP公告.pdf' },
      { id: '2', name: '2022.3.17中药材生产质量管理规范（GAP正文）', date: '2022-03-17', filename: '2022.3.17中药材生产质量管理规范（GAP正文）.pdf' },
      { id: '3', name: '2023.1.3国家药监局《关于进一步加强中药科学监管 促进中药传承创新发展的若干措施》', date: '2023-01-03', filename: '2023.1.3国家药监局《关于进一步加强中药科学监管 促进中药传承创新发展的若干措施》.pdf' },
      { id: '4', name: '2023.2.10国务院办公厅《中医药振兴发展重大工程实施方案》全文', date: '2023-02-10', filename: '2023.2.10国务院办公厅《中医药振兴发展重大工程实施方案》全文.pdf' },
      { id: '5', name: '2023.3.3国家中医药局解读《中医药振兴发展重大工程实施方案》', date: '2023-03-03', filename: '2023.3.3国家中医药局解读《中医药振兴发展重大工程实施方案》.pdf' },
      { id: '6', name: '2023.4.14国家GAP专家组名单', date: '2023-04-14', filename: '2023.4.14国家GAP专家组名单.pdf' },
      { id: '7', name: '2023.4.14国家药监局关于组建GAP专家工作组的通知', date: '2023-04-14', filename: '2023.4.14国家药监局关于组建GAP专家工作组的通知.pdf' },
      { id: '8', name: '2023.6.12国家药监局综合司关于印发《中药材生产质量管理规范》监督实施示范建设方案的通知', date: '2023-06-12', filename: '2023.6.12国家药监局综合司关于印发《中药材生产质量管理规范》监督实施示范建设方案的通知.pdf' },
      { id: '9', name: '2023.6.28中药材GAP检查指南', date: '2023-06-28', filename: '2023.6.28中药材GAP检查指南.pdf' },
      { id: '10', name: '2023.6.28中药材GAP实施技术指导原则', date: '2023-06-28', filename: '2023.6.28中药材GAP实施技术指导原则.pdf' },
      { id: '11', name: '2023.7.12《中药饮片标签管理规定》', date: '2023-07-12', filename: '2023.7.12《中药饮片标签管理规定》.pdf' },
      { id: '12', name: '2024.4中共中央国务院印发《加快建设农业强国规划（2024－2035年）》', date: '2024-04', filename: '2024.4中共中央国务院印发《加快建设农业强国规划（2024－2035年）》.docx' },
      { id: '13', name: '2025.1.1《中药标准管理专门规定》', date: '2025-01-01', filename: '2025.1.1《中药标准管理专门规定》.pdf' },
      { id: '14', name: '2025.3.15国务院办公厅关于提升中药质量促进中医药产业高质量发展的意见', date: '2025-03-15', filename: '2025.3.15国务院办公厅关于提升中药质量促进中医药产业高质量发展的意见.pdf' },
      { id: '15', name: '2025.9.8中药生产监督管理专门规定', date: '2025-09-08', filename: '2025.9.8中药生产监督管理专门规定.pdf' },
      { id: '16', name: '2025.12.23中药饮片追溯码编码规则(征求意见稿)-国家医保局', date: '2025-12-23', filename: '2025.12.23中药饮片追溯码编码规则(征求意见稿)-国家医保局.pdf' },
      { id: '17', name: '2026.1.16中华人民共和国药品管理法实施条例', date: '2026-01-16', filename: '2026.1.16 中华人民共和国药品管理法实施条例.pdf' },
      { id: '18', name: '2023.10.19关于公布"咸宁市首批中药材GAP试点基地名单"的通知', date: '2023-10-19', filename: '2023.10.19 关于公布"咸宁市首批中药材GAP试点基地名单"的通知(红头).pdf' },
      { id: '19', name: '2023.11.6县人民政府办公室关于印发巴东县生物医药产业高质量发展奖补办法（试行）的通知', date: '2023-11-06', filename: '2023.11.6 县人民政府办公室关于印发巴东县生物医药产业高质量发展奖补办法（试行）的通知.pdf' },
      { id: '20', name: '2024.3.12县人民政府关于印发宣恩县支持中药材产业高质量发展奖补办法（试行）的通知', date: '2024-03-12', filename: '2024.3.12 县人民政府关于印发宣恩县支持中药材产业高质量发展奖补办法（试行）的通知.pdf' },
      { id: '21', name: '2024.3.28利川-关于下达2024年提前批中央衔接资金项目计划的通知', date: '2024-03-28', filename: '2024.3.28 利川-关于下达2024年提前批中央衔接资金项目计划的通知.pdf' },
      { id: '22', name: '2024.4.29竹溪县人民政府办公室关于印发竹溪县农业产业发展奖补实施方案的通知', date: '2024-04-29', filename: '2024.4.29竹溪县人民政府办公室关于印发竹溪县农业产业发展奖补实施方案的通知.pdf' },
      { id: '23', name: '2024.9.12《湖北省推进中药材生产质量管理规范实施意见》', date: '2024-09-12', filename: '2024.9.12 《湖北省推进中药材生产质量管理规范实施意见》.pdf' },
      { id: '24', name: '2024.9.12湖北省推进中药材生产质量管理规范实施意见', date: '2024-09-12', filename: '2024.9.12 湖北省推进中药材生产质量管理规范实施意见.pdf' },
      { id: '25', name: '2024.10.16关于征求《黄冈市实施中药材生产质量管理规范三年行动方案（2024-2026年）》意见的函', date: '2024-10-16', filename: '2024.10.16 关于征求《黄冈市实施中药材生产质量管理规范三年行动方案（2024-2026年）（征求意见稿）》意见的函 (1).pdf' },
      { id: '26', name: '2025.7.28关于印发《振兴湖北道地药材三年行动计划（2025—2027年）》的通知', date: '2025-07-28', filename: '2025.7.28 关于印发《振兴湖北道地药材三年行动计划（2025—2027年）》的通知.pdf' },
      { id: '27', name: '2025 湖北省《中药材生产质量管理规范》延伸检查申请材料清单', date: '2025-03-25', filename: '湖北省《中药材生产质量管理规范》延伸检查申请材料清单.doc' },
      { id: '28', name: '2025.6 湖北省中药材GAP延伸检查申报操作手册', date: '2025-06-01', filename: '湖北省中药材GAP延伸检查申报操作手册.doc' },
      { id: '29', name: '2025.6 湖北省中药材生产质量管理规范检查要点', date: '2025-06-01', filename: '湖北省中药材生产质量管理规范检查要点.doc' },
      { id: '30', name: '2025.12.31国家医疗保障局办公室关于修订《医保药品中药饮片编码规则和方法》的通知', date: '2025-12-31', filename: '2025.12.31国家医疗保障局办公室关于修订《医保药品中药饮片编码规则和方法》的通知.pdf' },
      { id: '31', name: '2026.1.29关于印发咸丰县中医药传承创新发展奖补办法（试行）的通知', date: '2026-01-29', filename: '2026.1.29关于印发咸丰县中医药传承创新发展奖补办法（试行）的通知.pdf' },
      { id: '32', name: '2026.1.30中药工业高质量发展实施方案（2026—2030年）', date: '2026-01-30', filename: '2026.1.30中药工业高质量发展实施方案（2026—2030年）.pdf' },
      { id: '33', name: '2023.4.12 安徽-关于印发推进中药材生产质量管理规范实施意见的通知', date: '2023-04-12', filename: '2023.4.12 安徽-关于印发推进中药材生产质量管理规范实施意见的通知.docx' },
      { id: '34', name: '2023.9.5 关于公布安徽省第一批中药材GAP示范建设单位及品种的通知', date: '2023-09-05', filename: '2023.09.05关于公布安徽省第一批中药材GAP示范建设单位及品种的通知.pdf' },
      { id: '35', name: '2023.9.19 关于组建安徽省药品监督管理局推进中药材GAP示范建设专家工作组的通知', date: '2023-09-19', filename: '2023-09-19 关于组建安徽省药品监督管理局推进中药材GAP示范建设专家工作组的通知.pdf' },
      { id: '36', name: '2023.11.7 关于印发《安徽省中药材GAP监督实施示范建设检查要点》等通知', date: '2023-11-07', filename: '2023-11-07关于印发《安徽省中药材GAP监督实施示范建设检查要点》通知.pdf' },
      { id: '37', name: '2023.11.16 关于确定安徽省第二批中药材GAP示范建设单位及品种的通知', date: '2023-11-16', filename: '2023.11.16关于确定安徽省第二批中药材GAP示范建设单位及品种的通知.pdf' },
      { id: '38', name: '2023.11.8 福建省贯彻落实《中药材生产质量管理规范》实施意见', date: '2023-11-08', filename: '2023.11.8 福建省贯彻落实《中药材生产质量管理规范》实施意见.docx' },
      { id: '39', name: '2024.6.24 福建省药品监督管理局关于印发福建省中药材生产质量管理规范实施工作方案的通知', date: '2024-06-24', filename: '2024-06-24 福建省药品监督管理局关于印发福建省中药材生产质量管理规范实施工作方案的通知.docx' },
      { id: '40', name: '2022.9.16 甘肃关于贯彻落实《中药材生产质量管理规范》的实施意见', date: '2022-09-16', filename: '2022.9.16 甘肃关于贯彻落实《中药材生产质量管理规范》的实施意见.docx' },
      { id: '41', name: '2024.4.26 甘肃省中药材GAP基地建设指南', date: '2024-04-26', filename: '2024-04-26甘肃省中药材GAP基地建设指南.pdf' },
      { id: '42', name: '甘肃省《中药材生产质量管理规范》基地符合性', date: '2024-01-01', filename: '甘肃省《中药材生产质量管理规范》基地符合性.docx' },
      { id: '43', name: '甘肃省中药材GAP基地自评价申报书', date: '2024-01-01', filename: '甘肃省中药材 GAP 基地自评价申报书.docx' },
      { id: '44', name: '甘肃省中药材GAP基地现场核查评分表', date: '2024-01-01', filename: '甘肃省中药材GAP基地现场核查评分表.doc' },
      { id: '45', name: '中药材GAP基地评价申报资料清单', date: '2024-01-01', filename: '中药材GAP基地评价申报资料清单.doc' },
      { id: '46', name: '2023.6.28 广西中医药壮瑶医药振兴发展重大工程实施方案', date: '2023-06-28', filename: '2023.6.28 广西中医药壮瑶医药振兴发展重大工程实施方案.docx' },
      { id: '47', name: '广西壮族自治区规范中药材产地趁鲜切制加工指导意见（试行）', date: '2023-01-01', filename: '附件1.广西壮族自治区规范中药材产地趁鲜切制加工指导意见（试行）.docx' },
      { id: '48', name: '关于征求《广西规范中药材产地趁鲜切制加工指导意见（试行）》修改意见的函', date: '2023-01-01', filename: '关于征求《广西规范中药材产地趁鲜切制加工指导意见（试行）》修改意见的函.pdf' },
      { id: '49', name: '《贵州省推进中药材生产质量管理规范实施意见》政策解读', date: '2023-01-01', filename: '《贵州省推进中药材生产质量管理规范实施意见》政策解读.pdf' },
      { id: '50', name: '贵州省推进中药材生产质量管理规范实施意见', date: '2023-01-01', filename: '贵州省推进中药材生产质量.docx' },
      { id: '51', name: '省药品监管局等部门关于印发《贵州省推进中药材生产质量管理规范实施意见》的通知', date: '2023-01-01', filename: '省药品监管局 省农业农村厅关于印发《贵州省推进中药材生产质量管理规范实施意见》的通知.pdf' },
      { id: '52', name: '2023.9.20 河北省推进《中药材生产质量管理规范》实施意见', date: '2023-09-20', filename: '2023-09-20河北省推进《中药材生产质量管理规范》实施意见.docx' },
      { id: '53', name: '2023.11.14 河北省推进《中药材生产质量管理规范》', date: '2023-11-14', filename: '2023.11.14河北省推进《中药材生产质量管理规范》.docx' },
      { id: '54', name: '2024.4.12 中药材GAP自评报告报送程序', date: '2024-04-12', filename: '2024-04-12中药材GAP自评报告报送程序.doc.doc' },
      { id: '55', name: '2024.4.12 中药材GAP自评报告材料清单', date: '2024-04-12', filename: '2024-04-12中药材GAP自评报告材料清单.docx' },
      { id: '56', name: '2024.7.2 河南省贯彻落实《中药材生产质量管理规范》的实施意见', date: '2024-07-02', filename: '2024-07-02 河南省药品监督管理局关于印发河南省贯彻落实《中药材生产质量管理规范》的实施意见.docx' },
      { id: '57', name: '2023.8.18 黑龙江省中医药管理局关于推动实施《中药材生产质量管理规范》的通告', date: '2023-08-18', filename: '2023.8.18 黑龙江省中医药管理局关于推动实施《中药材生产质量管理规范》的通告.docx' },
      { id: '58', name: '2023.11.8 黑龙江省药监局中药材GAP专家工作组名单（第一期）', date: '2023-11-08', filename: '2023.11.8黑龙江省药监局中药材GAP专家工作组名单（第一期）.doc' },
      { id: '59', name: '2024.10.29 黑龙江省《中药材生产质量管理规范》基地符合性检查管理规程（试行）', date: '2024-10-29', filename: '2024.10.29省局关于印发《黑龙江省〈中药材生产质量管理规范〉基地符合性检查管理规程（试行）》的通知.docx' },
      { id: '60', name: '黑龙江省中药材GAP基地自评价申报书', date: '2024-01-01', filename: '附件1 黑龙江省中药材GAP基地自评价申报书.doc' },
      { id: '61', name: '中药材GAP符合性（延伸检查）申报资料清单', date: '2024-01-01', filename: '附件2 中药材GAP符合性（延伸检查）申报资料清单.doc' },
      { id: '62', name: '黑龙江省中药材GAP基地现场检查评分表', date: '2024-01-01', filename: '附件3 黑龙江省中药材GAP基地现场检查评分表.doc' },
      { id: '63', name: '湖南省药品监督管理局关于推荐《中药材生产质量管理规范》专家工作组专家人选的函', date: '2025-01-01', filename: '湖南省药品监督管理局关于推荐《中药材生产质量管理规范》专家工作组专家人选的函.pdf' },
      { id: '64', name: '江苏省中药材GAP监督实施检查要点及风险评定原则', date: '2024-01-01', filename: '江苏省中药材GAP监督实施检查要点及风险评定原则.docx' },
      { id: '65', name: '江苏中药材GAP符合性自评报告材料清单', date: '2024-01-01', filename: '江苏中药材GAP符合性自评报告材料清单.docx' },
      { id: '66', name: '2023.8.29 江西省推进中药材生产质量管理规范示范建设实施细则', date: '2023-08-29', filename: '2023.8.29 江西省药品监督管理局关于印发《推进中药材生产质量管理规范示范建设实施细则》的通知.pdf' },
      { id: '67', name: '2023.9.12 江西省关于贯彻落实《中药材生产质量管理规范》实施意见的通知', date: '2023-09-12', filename: '2023.9.12江西省《关于贯彻落实(中药材生产质量管理规范实施意见》的通知.pdf' },
      { id: '68', name: '2024.3.8 江西省关于开展第二批中药材GAP示范建设重点企业和品种遴选工作的通知', date: '2024-03-08', filename: '2024.3.8 江西省药品监督管理局关于开展第二批中药材GAP示范建设重点企业和品种遴选工作的通知.pdf' },
      { id: '69', name: '2024.3.19 江西省药品监督管理局关于印发2024年江西省中药生产监管工作要点的通知', date: '2024-03-19', filename: '2024.3.19江西省药品监督管理局关于印发2024年江西省中药生产监管工作要点的通知.jpg' },
      { id: '70', name: '2024.7.15 关于公布江西省中药材GAP专家增补名单及省级中药材GAP检查员名单的通知', date: '2024-07-15', filename: '2024.7.15关于公布江西省中药材GAP专家增补名单及省级中药材GAP检查员名单的通知.jpg' },
      { id: '71', name: '山东省实施中药材生产质量管理规范指导手册', date: '2024-01-01', filename: '山东省实施中药材生产质量管理规范指导手册.docx' },
      { id: '72', name: '《山东省实施中药材生产质量管理规范指导手册》（征求意见稿）专家解读', date: '2024-01-01', filename: '山东省药品监督管理局《山东省实施中药材生产质量管理规范指导手册》专家解读.pdf' },
      { id: '73', name: '2025.7.2 山西省提升中药质量促进中医药产业高质量发展的若干措施', date: '2025-07-02', filename: '2025.7.2 «山西省提升中药质量促进中医药产业高质量发展的若干措施».pdf' },
      { id: '74', name: '陕西省中药材GAP基地申报流程图', date: '2024-01-01', filename: '附件二：陕西省中药材GAP基地申报流程图 (1).pdf' },
      { id: '75', name: '陕西省中药材GAP基地评价管理系统操作手册', date: '2024-01-01', filename: '附件一：陕西省中药材GAP基地评价申报管理系统-操作手册 (1).pdf' },
      { id: '76', name: '2024 陕药协发〔2024〕22号 关于公布陕西省中药材GAP基地评价申报管理系统操作手册及中药材GAP基地申报流程图的通知', date: '2024-01-01', filename: '陕药协发〔2024〕22号关于公布陕西省中药材GAP基地评价申报管理系统操作手册及中药材GAP基地申报流程图的通知 (1).pdf' },
      { id: '77', name: '2024 陕药协字〔2024〕20号 关于发布陕西省中药材GAP基地认定验收程序的通知', date: '2024-01-01', filename: '陕药协字〔2024〕20号关于发布陕西省中药材GAP基地认定验收程序的通知 (2).pdf' },
      { id: '78', name: '2023.10.9 四川省推进《中药材生产质量管理规范》监督实施示范建设工作实施细则', date: '2023-10-09', filename: '2023.10.9《四川省推进〈中药材生产质量管理规范〉监督实施示范建设工作实施细则》的通知.pdf' },
      { id: '79', name: '新疆自治区推进《中药材生产质量管理规范》示范建设实施方案', date: '2023-01-01', filename: '《新疆自治区推进〈中药材生产质量管理规范〉示范建设实施方案.pdf' },
      { id: '80', name: '2023.12.6 云南省中药材GAP基地评价管理办法', date: '2023-12-06', filename: '2023.12.6云南省中药材GAP基地评价管理办法.docx' },
      { id: '81', name: '2023.12.6 云南中药材GAP基地评价工作通知', date: '2023-12-06', filename: '2023.12.6云南中药材GAP基地评价工作通知.pdf' },
      { id: '82', name: '2023.10.19 云南省中药材GAP基地评价管理办法（试行）', date: '2023-10-19', filename: '2023-10-19关于印发《云南省中药材GAP基地评价管理办法（试行）》的通知.pdf' },
      { id: '83', name: '2025.1.21 云南省财政支持中药材产业若干政策措施', date: '2025-01-21', filename: '2025.1.21 云南省财政厅等11部门关于印发《云南省财政支持中药材产业若干政策措施》的通知.pdf' },
      { id: '84', name: '浙江省中药材GAP相关公告', date: '2024-01-01', filename: '浙江省相关公告.pdf' },
      { id: '85', name: '2023.8.2 重庆市药品监督管理局实施中药材生产质量管理规范工作指导原则', date: '2023-08-02', filename: '2023.8.2 《重庆市药品监督管理局 实施中药材生产质量管理规范工作指导原则》的通知.doc' },
      { id: '86', name: '2023.8.28 重庆市中药材生产质量管理规范延伸检查技术参考', date: '2023-08-28', filename: '2023.8.28 重庆市中药材生产质量管理规范延伸检查技术参考.doc' },
      { id: '87', name: '重庆市中药材GAP延伸检查细则', date: '2023-08-28', filename: '重庆市延伸检查细则.xlsx' },
    ];
    
    policyFiles.forEach((file, index) => {
      allItems.push({
        id: `policy_${file.id}`,
        originalId: parseInt(file.id),
        type: 'policy',
        category: 'policy',
        categoryLabel: '政策法规',
        title: file.name,
        description: file.name,
        fileUrl: `/api/files/${encodeURIComponent(file.filename)}`,
        fileName: file.filename,
        status: 'active',
        createdAt: file.date.replace(/\./g, '-'),
        userName: '系统导入',
        sourceTable: 'policy_files'
      });
    });

    // 6. 获取用户分享内容（保留，但分类为技术资料或专家课程）
    const sharesResult = await this.pool.query(`
      SELECT 
        ks.id,
        ks.type,
        ks.category,
        ks.title,
        ks.description,
        ks.file_name as "fileName",
        ks.file_url as "fileUrl",
        ks.link_url as "linkUrl",
        ks.status,
        ks.created_at as "createdAt",
        up.display_name as "userName"
      FROM knowledge_shares ks
      LEFT JOIN users u ON ks.user_id = u.id
      LEFT JOIN user_profiles up ON ks.user_id = up.user_id
      WHERE ks.status != 'deleted'
      ORDER BY ks.created_at DESC
    `);
    sharesResult.rows.forEach(row => {
      const categoryLabel = row.category === 'tech' ? '技术资料' : '专家课程';
      allItems.push({
        id: `share_${row.id}`,
        originalId: row.id,
        type: row.type,
        category: row.category,
        categoryLabel: categoryLabel,
        title: row.title,
        description: row.description,
        fileName: row.fileName,
        fileUrl: row.fileUrl,
        linkUrl: row.linkUrl,
        status: row.status,
        createdAt: this.formatDate(new Date(row.createdAt)),
        userName: row.userName || '用户分享',
        sourceTable: 'knowledge_shares'
      });
    });

    // 按创建时间排序
    allItems.sort((a, b) => {
      const dateA = new Date(a.createdAt.replace(/\//g, '-')).getTime();
      const dateB = new Date(b.createdAt.replace(/\//g, '-')).getTime();
      return dateB - dateA;
    });

    return allItems;
  }

  // 通过审核
  async approveShare(id: number): Promise<void> {
    await this.pool.query(`
      UPDATE knowledge_shares 
      SET status = 'approved', updated_at = CURRENT_TIMESTAMP 
      WHERE id = $1
    `, [id]);

    // 获取分享内容详情
    const shareResult = await this.pool.query(`
      SELECT * FROM knowledge_shares WHERE id = $1
    `, [id]);

    if (shareResult.rows.length > 0) {
      const share = shareResult.rows[0];
      
      // 如果是技术资料，同步到 tech_documents 表
      if (share.category === 'tech') {
        await this.pool.query(`
          INSERT INTO tech_documents (title, description, file_url, file_name, file_type)
          VALUES ($1, $2, $3, $4, $5)
        `, [
          share.title,
          share.description,
          share.file_url,
          share.file_name,
          share.file_name?.split('.').pop() || 'unknown'
        ]);
      }
      
      // 如果是课件分享，可以同步到 expert_courses 表
      if (share.category === 'courseware') {
        await this.pool.query(`
          INSERT INTO expert_courses (title, description, file_url, file_name)
          VALUES ($1, $2, $3, $4)
        `, [
          share.title,
          share.description,
          share.file_url,
          share.file_name
        ]);
      }
    }
  }

  // 拒绝审核
  async rejectShare(id: number, reason: string): Promise<void> {
    await this.pool.query(`
      UPDATE knowledge_shares 
      SET status = 'rejected', reject_reason = $2, updated_at = CURRENT_TIMESTAMP 
      WHERE id = $1
    `, [id, reason]);
  }

  // 取消审核（将已通过的内容重新变为待审核）
  async cancelApproval(id: number): Promise<void> {
    await this.pool.query(`
      UPDATE knowledge_shares 
      SET status = 'pending', updated_at = CURRENT_TIMESTAMP 
      WHERE id = $1
    `, [id]);

    // 删除已同步到其他表的内容
    const shareResult = await this.pool.query(`
      SELECT * FROM knowledge_shares WHERE id = $1
    `, [id]);

    if (shareResult.rows.length > 0) {
      const share = shareResult.rows[0];
      
      // 删除技术资料表中的同步内容
      if (share.category === 'tech') {
        await this.pool.query(`
          DELETE FROM tech_documents WHERE file_url = $1
        `, [share.file_url]);
      }
      
      // 删除专家课程表中的同步内容
      if (share.category === 'courseware') {
        await this.pool.query(`
          DELETE FROM expert_courses WHERE file_url = $1
        `, [share.file_url]);
      }
    }
  }

  // 删除知识库内容（管理员专用）- 支持删除所有知识库表的数据
  async deleteKnowledgeItem(id: string): Promise<void> {
    // 解析 id 格式: "tech_123", "course_456", "article_789", "share_101"
    const [type, originalId] = id.split('_');
    const numericId = parseInt(originalId);

    switch (type) {
      case 'tech':
        // 删除技术资料（软删除）
        await this.pool.query(`
          UPDATE tech_documents 
          SET status = 'deleted' 
          WHERE id = $1
        `, [numericId]);
        break;

      case 'course':
        // 删除专家课程
        await this.pool.query(`
          DELETE FROM expert_courses WHERE id = $1
        `, [numericId]);
        break;

      case 'article':
        // 删除专家文章
        await this.pool.query(`
          DELETE FROM expert_articles WHERE id = $1
        `, [numericId]);
        break;

      case 'share':
        // 删除用户分享内容
        const shareResult = await this.pool.query(`
          SELECT * FROM knowledge_shares WHERE id = $1
        `, [numericId]);

        if (shareResult.rows.length > 0) {
          const share = shareResult.rows[0];
          
          // 删除已同步到其他表的内容
          if (share.category === 'tech' && share.file_url) {
            await this.pool.query(`
              DELETE FROM tech_documents WHERE file_url = $1
            `, [share.file_url]);
          }
          
          if (share.category === 'courseware' && share.file_url) {
            await this.pool.query(`
              DELETE FROM expert_courses WHERE file_url = $1
            `, [share.file_url]);
          }
        }

        // 删除分享记录
        await this.pool.query(`
          DELETE FROM knowledge_shares WHERE id = $1
        `, [numericId]);
        break;

      case 'policy':
        // 删除政策法规（软删除）
        await this.pool.query(`
          UPDATE tech_documents 
          SET status = 'deleted' 
          WHERE id = $1
        `, [numericId]);
        break;

      case 'activity':
        // 删除展会活动
        await this.pool.query(`
          DELETE FROM activities WHERE id = $1
        `, [numericId]);
        break;

      case 'policy':
        // 政策法规使用静态数据，不支持删除
        // 如果需要删除，需要修改后端静态配置
        throw new Error('政策法规数据来自系统配置，暂不支持删除');

      default:
        throw new Error('无效的内容类型');
    }
  }

  // 删除分享内容（管理员专用）- 保留旧方法兼容性
  async deleteShare(id: number): Promise<void> {
    await this.deleteKnowledgeItem(`share_${id}`);
  }

  // ==================== 统计相关方法 ====================

  // 获取单个文件的统计数据
  async getStats(category: string, itemId: string): Promise<{ views: number; downloads: number }> {
    try {
      const result = await this.pool.query(`
        SELECT views, downloads FROM knowledge_stats 
        WHERE category = $1 AND item_id = $2
      `, [category, itemId]);

      if (result.rows.length > 0) {
        return {
          views: result.rows[0].views || 0,
          downloads: result.rows[0].downloads || 0
        };
      }

      // 如果没有记录，创建一条新记录
      await this.pool.query(`
        INSERT INTO knowledge_stats (category, item_id, views, downloads)
        VALUES ($1, $2, 0, 0)
        ON CONFLICT (category, item_id) DO NOTHING
      `, [category, itemId]);

      return { views: 0, downloads: 0 };
    } catch (error) {
      console.error('获取统计数据失败:', error);
      return { views: 0, downloads: 0 };
    }
  }

  // 批量获取统计数据
  async getBatchStats(category: string, itemIds: string[]): Promise<Record<string, { views: number; downloads: number }>> {
    try {
      if (itemIds.length === 0) return {};

      const result = await this.pool.query(`
        SELECT item_id, views, downloads FROM knowledge_stats 
        WHERE category = $1 AND item_id = ANY($2)
      `, [category, itemIds]);

      const statsMap: Record<string, { views: number; downloads: number }> = {};
      for (const row of result.rows) {
        statsMap[row.item_id] = {
          views: row.views || 0,
          downloads: row.downloads || 0
        };
      }

      // 为没有统计记录的项目返回默认值
      for (const itemId of itemIds) {
        if (!statsMap[itemId]) {
          statsMap[itemId] = { views: 0, downloads: 0 };
        }
      }

      return statsMap;
    } catch (error) {
      console.error('批量获取统计数据失败:', error);
      const statsMap: Record<string, { views: number; downloads: number }> = {};
      for (const itemId of itemIds) {
        statsMap[itemId] = { views: 0, downloads: 0 };
      }
      return statsMap;
    }
  }

  // 增加观看次数
  async incrementViews(category: string, itemId: string): Promise<{ views: number; downloads: number }> {
    try {
      // 先尝试更新
      const updateResult = await this.pool.query(`
        UPDATE knowledge_stats 
        SET views = views + 1, updated_at = CURRENT_TIMESTAMP 
        WHERE category = $1 AND item_id = $2
        RETURNING views, downloads
      `, [category, itemId]);

      if (updateResult.rows.length > 0) {
        return {
          views: updateResult.rows[0].views,
          downloads: updateResult.rows[0].downloads
        };
      }

      // 如果没有记录，先插入再更新
      await this.pool.query(`
        INSERT INTO knowledge_stats (category, item_id, views, downloads)
        VALUES ($1, $2, 1, 0)
        ON CONFLICT (category, item_id) 
        DO UPDATE SET views = knowledge_stats.views + 1
        RETURNING views, downloads
      `, [category, itemId]);

      return { views: 1, downloads: 0 };
    } catch (error) {
      console.error('增加观看次数失败:', error);
      return { views: 0, downloads: 0 };
    }
  }

  // 增加下载次数
  async incrementDownloads(category: string, itemId: string): Promise<{ views: number; downloads: number }> {
    try {
      // 先尝试更新
      const updateResult = await this.pool.query(`
        UPDATE knowledge_stats 
        SET downloads = downloads + 1, updated_at = CURRENT_TIMESTAMP 
        WHERE category = $1 AND item_id = $2
        RETURNING views, downloads
      `, [category, itemId]);

      if (updateResult.rows.length > 0) {
        return {
          views: updateResult.rows[0].views,
          downloads: updateResult.rows[0].downloads
        };
      }

      // 如果没有记录，先插入再更新
      await this.pool.query(`
        INSERT INTO knowledge_stats (category, item_id, views, downloads)
        VALUES ($1, $2, 0, 1)
        ON CONFLICT (category, item_id) 
        DO UPDATE SET downloads = knowledge_stats.downloads + 1
        RETURNING views, downloads
      `, [category, itemId]);

      return { views: 0, downloads: 1 };
    } catch (error) {
      console.error('增加下载次数失败:', error);
      return { views: 0, downloads: 0 };
    }
  }
}
