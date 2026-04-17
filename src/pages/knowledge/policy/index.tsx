import { View, Text, ScrollView, Input } from '@tarojs/components'
import Taro, { getEnv, ENV_TYPE } from '@tarojs/taro'
import { useState, useEffect } from 'react'
import { Network } from '@/network'
import FavoriteButton from '@/components/FavoriteButton'
import BackButton from '@/components/BackButton'
import { usePageShare } from '@/hooks/usePageShare'
import './index.scss'

interface PolicyFile {
  id: string
  name: string
  date: string
  type: 'pdf' | 'docx'
  filename: string
  size?: string
  views?: number
  downloads?: number
}

interface StatsMap {
  [itemId: string]: { views: number; downloads: number }
}

// 政策法规文件列表 - 使用新的文件代理接口
const policyFiles: PolicyFile[] = [
  {
    id: '1',
    name: '2022.3.17新版GAP公告',
    date: '2022-03-17',
    type: 'pdf',
    filename: '2022.3.17新版GAP公告.pdf',
    size: 'PDF'
  },
  {
    id: '2',
    name: '2022.3.17中药材生产质量管理规范（GAP正文）',
    date: '2022-03-17',
    type: 'pdf',
    filename: '2022.3.17中药材生产质量管理规范（GAP正文）.pdf',
    size: 'PDF'
  },
  {
    id: '3',
    name: '2023.1.3国家药监局《关于进一步加强中药科学监管 促进中药传承创新发展的若干措施》',
    date: '2023-01-03',
    type: 'pdf',
    filename: '2023.1.3国家药监局《关于进一步加强中药科学监管 促进中药传承创新发展的若干措施》.pdf',
    size: 'PDF'
  },
  {
    id: '4',
    name: '2023.2.10国务院办公厅《中医药振兴发展重大工程实施方案》全文',
    date: '2023-02-10',
    type: 'pdf',
    filename: '2023.2.10国务院办公厅《中医药振兴发展重大工程实施方案》全文.pdf',
    size: 'PDF'
  },
  {
    id: '5',
    name: '2023.3.3国家中医药局解读《中医药振兴发展重大工程实施方案》',
    date: '2023-03-03',
    type: 'pdf',
    filename: '2023.3.3国家中医药局解读《中医药振兴发展重大工程实施方案》.pdf',
    size: 'PDF'
  },
  {
    id: '6',
    name: '2023.4.14国家GAP专家组名单',
    date: '2023-04-14',
    type: 'pdf',
    filename: '2023.4.14国家GAP专家组名单.pdf',
    size: 'PDF'
  },
  {
    id: '7',
    name: '2023.4.14国家药监局关于组建GAP专家工作组的通知',
    date: '2023-04-14',
    type: 'pdf',
    filename: '2023.4.14国家药监局关于组建GAP专家工作组的通知.pdf',
    size: 'PDF'
  },
  {
    id: '8',
    name: '2023.6.12国家药监局综合司关于印发《中药材生产质量管理规范》监督实施示范建设方案的通知',
    date: '2023-06-12',
    type: 'pdf',
    filename: '2023.6.12国家药监局综合司关于印发《中药材生产质量管理规范》监督实施示范建设方案的通知.pdf',
    size: 'PDF'
  },
  {
    id: '9',
    name: '2023.6.28中药材GAP检查指南',
    date: '2023-06-28',
    type: 'pdf',
    filename: '2023.6.28中药材GAP检查指南.pdf',
    size: 'PDF'
  },
  {
    id: '10',
    name: '2023.6.28中药材GAP实施技术指导原则',
    date: '2023-06-28',
    type: 'pdf',
    filename: '2023.6.28中药材GAP实施技术指导原则.pdf',
    size: 'PDF'
  },
  {
    id: '11',
    name: '2023.7.12《中药饮片标签管理规定》',
    date: '2023-07-12',
    type: 'pdf',
    filename: '2023.7.12《中药饮片标签管理规定》.pdf',
    size: 'PDF'
  },
  {
    id: '12',
    name: '2024.4中共中央国务院印发《加快建设农业强国规划（2024－2035年）》',
    date: '2024-04',
    type: 'docx',
    filename: '2024.4中共中央国务院印发《加快建设农业强国规划（2024－2035年）》.docx',
    size: 'DOCX'
  },
  {
    id: '13',
    name: '2025.1.1《中药标准管理专门规定》',
    date: '2025-01-01',
    type: 'pdf',
    filename: '2025.1.1《中药标准管理专门规定》.pdf',
    size: 'PDF'
  },
  {
    id: '14',
    name: '2025.3.15国务院办公厅关于提升中药质量促进中医药产业高质量发展的意见',
    date: '2025-03-15',
    type: 'pdf',
    filename: '2025.3.15国务院办公厅关于提升中药质量促进中医药产业高质量发展的意见.pdf',
    size: 'PDF'
  },
  {
    id: '15',
    name: '2025.9.8中药生产监督管理专门规定',
    date: '2025-09-08',
    type: 'pdf',
    filename: '2025.9.8中药生产监督管理专门规定.pdf',
    size: 'PDF'
  },
  {
    id: '16',
    name: '2025.12.23中药饮片追溯码编码规则(征求意见稿)-国家医保局',
    date: '2025-12-23',
    type: 'pdf',
    filename: '2025.12.23中药饮片追溯码编码规则(征求意见稿)-国家医保局.pdf',
    size: 'PDF'
  },
  {
    id: '17',
    name: '2026.1.16中华人民共和国药品管理法实施条例',
    date: '2026-01-16',
    type: 'pdf',
    filename: '2026.1.16 中华人民共和国药品管理法实施条例.pdf',
    size: 'PDF'
  },
  {
    id: '18',
    name: '2023.10.19关于公布"咸宁市首批中药材GAP试点基地名单"的通知',
    date: '2023-10-19',
    type: 'pdf',
    filename: '2023.10.19 关于公布"咸宁市首批中药材GAP试点基地名单"的通知(红头).pdf',
    size: 'PDF'
  },
  {
    id: '19',
    name: '2023.11.6县人民政府办公室关于印发巴东县生物医药产业高质量发展奖补办法（试行）的通知',
    date: '2023-11-06',
    type: 'pdf',
    filename: '2023.11.6 县人民政府办公室关于印发巴东县生物医药产业高质量发展奖补办法（试行）的通知.pdf',
    size: 'PDF'
  },
  {
    id: '20',
    name: '2024.3.12县人民政府关于印发宣恩县支持中药材产业高质量发展奖补办法（试行）的通知',
    date: '2024-03-12',
    type: 'pdf',
    filename: '2024.3.12 县人民政府关于印发宣恩县支持中药材产业高质量发展奖补办法（试行）的通知.pdf',
    size: 'PDF'
  },
  {
    id: '21',
    name: '2024.3.28利川-关于下达2024年提前批中央衔接资金项目计划的通知',
    date: '2024-03-28',
    type: 'pdf',
    filename: '2024.3.28 利川-关于下达2024年提前批中央衔接资金项目计划的通知.pdf',
    size: 'PDF'
  },
  {
    id: '22',
    name: '2024.4.29竹溪县人民政府办公室关于印发竹溪县农业产业发展奖补实施方案的通知',
    date: '2024-04-29',
    type: 'pdf',
    filename: '2024.4.29竹溪县人民政府办公室关于印发竹溪县农业产业发展奖补实施方案的通知.pdf',
    size: 'PDF'
  },
  {
    id: '23',
    name: '2024.9.12《湖北省推进中药材生产质量管理规范实施意见》',
    date: '2024-09-12',
    type: 'pdf',
    filename: '2024.9.12 《湖北省推进中药材生产质量管理规范实施意见》.pdf',
    size: 'PDF'
  },
  {
    id: '24',
    name: '2024.9.12湖北省推进中药材生产质量管理规范实施意见',
    date: '2024-09-12',
    type: 'pdf',
    filename: '2024.9.12 湖北省推进中药材生产质量管理规范实施意见.pdf',
    size: 'PDF'
  },
  {
    id: '25',
    name: '2024.10.16关于征求《黄冈市实施中药材生产质量管理规范三年行动方案（2024-2026年）》意见的函',
    date: '2024-10-16',
    type: 'pdf',
    filename: '2024.10.16 关于征求《黄冈市实施中药材生产质量管理规范三年行动方案（2024-2026年）（征求意见稿）》意见的函 (1).pdf',
    size: 'PDF'
  },
  {
    id: '26',
    name: '2025.7.28关于印发《振兴湖北道地药材三年行动计划（2025—2027年）》的通知',
    date: '2025-07-28',
    type: 'pdf',
    filename: '2025.7.28 关于印发《振兴湖北道地药材三年行动计划（2025—2027年）》的通知.pdf',
    size: 'PDF'
  },
  {
    id: '27',
    name: '2025 湖北省《中药材生产质量管理规范》延伸检查申请材料清单',
    date: '2025-03-25',
    type: 'docx',
    filename: '湖北省《中药材生产质量管理规范》延伸检查申请材料清单.doc',
    size: 'DOC'
  },
  {
    id: '28',
    name: '2025.6 湖北省中药材GAP延伸检查申报操作手册',
    date: '2025-06-01',
    type: 'docx',
    filename: '湖北省中药材GAP延伸检查申报操作手册.doc',
    size: 'DOC'
  },
  {
    id: '29',
    name: '2025.6 湖北省中药材生产质量管理规范检查要点',
    date: '2025-06-01',
    type: 'docx',
    filename: '湖北省中药材生产质量管理规范检查要点.doc',
    size: 'DOC'
  },
  {
    id: '30',
    name: '2025.12.31国家医疗保障局办公室关于修订《医保药品中药饮片编码规则和方法》的通知',
    date: '2025-12-31',
    type: 'pdf',
    filename: '2025.12.31国家医疗保障局办公室关于修订《医保药品中药饮片编码规则和方法》的通知.pdf',
    size: 'PDF'
  },
  {
    id: '31',
    name: '2026.1.29关于印发咸丰县中医药传承创新发展奖补办法（试行）的通知',
    date: '2026-01-29',
    type: 'pdf',
    filename: '2026.1.29关于印发咸丰县中医药传承创新发展奖补办法（试行）的通知.pdf',
    size: 'PDF'
  },
  {
    id: '32',
    name: '2026.1.30中药工业高质量发展实施方案（2026—2030年）',
    date: '2026-01-30',
    type: 'pdf',
    filename: '2026.1.30中药工业高质量发展实施方案（2026—2030年）.pdf',
    size: 'PDF'
  },
  {
    id: '33',
    name: '2023.4.12 安徽-关于印发推进中药材生产质量管理规范实施意见的通知',
    date: '2023-04-12',
    type: 'docx',
    filename: '2023.4.12 安徽-关于印发推进中药材生产质量管理规范实施意见的通知.docx',
    size: 'DOCX'
  },
  {
    id: '34',
    name: '2023.9.5 关于公布安徽省第一批中药材GAP示范建设单位及品种的通知',
    date: '2023-09-05',
    type: 'pdf',
    filename: '2023.09.05关于公布安徽省第一批中药材GAP示范建设单位及品种的通知.pdf',
    size: 'PDF'
  },
  {
    id: '35',
    name: '2023.9.19 关于组建安徽省药品监督管理局推进中药材GAP示范建设专家工作组的通知',
    date: '2023-09-19',
    type: 'pdf',
    filename: '2023-09-19 关于组建安徽省药品监督管理局推进中药材GAP示范建设专家工作组的通知.pdf',
    size: 'PDF'
  },
  {
    id: '36',
    name: '2023.11.7 关于印发《安徽省中药材GAP监督实施示范建设检查要点》和《中药材生产质量管理规范示范建设自评报告报送及审核工作程序》的通知',
    date: '2023-11-07',
    type: 'pdf',
    filename: '2023-11-07关于印发《安徽省中药材GAP监督实施示范建设检查要点》和《_中药材生产质量管理规范_示范建设自评报告报送及审核工作程序》的通知.pdf',
    size: 'PDF'
  },
  {
    id: '37',
    name: '2023.11.16 关于确定安徽省第二批中药材GAP示范建设单位及品种的通知',
    date: '2023-11-16',
    type: 'pdf',
    filename: '2023.11.16关于确定安徽省第二批中药材GAP示范建设单位及品种的通知.pdf',
    size: 'PDF'
  },
  // 福建省政策文件
  {
    id: '38',
    name: '2023.11.8 福建省贯彻落实《中药材生产质量管理规范》实施意见',
    date: '2023-11-08',
    type: 'docx',
    filename: '2023.11.8 福建省贯彻落实《中药材生产质量管理规范》实施意见.docx',
    size: 'DOCX'
  },
  {
    id: '39',
    name: '2024.6.24 福建省药品监督管理局关于印发福建省中药材生产质量管理规范实施工作方案的通知',
    date: '2024-06-24',
    type: 'docx',
    filename: '2024-06-24 福建省药品监督管理局关于印发福建省中药材生产质量管理规范实施工作方案的通知.docx',
    size: 'DOCX'
  },
  // 甘肃省政策文件
  {
    id: '40',
    name: '2022.9.16 甘肃关于贯彻落实《中药材生产质量管理规范》的实施意见',
    date: '2022-09-16',
    type: 'docx',
    filename: '2022.9.16 甘肃关于贯彻落实《中药材生产质量管理规范》的实施意见.docx',
    size: 'DOCX'
  },
  {
    id: '41',
    name: '2024.4.26 甘肃省中药材GAP基地建设指南',
    date: '2024-04-26',
    type: 'pdf',
    filename: '2024-04-26甘肃省中药材GAP基地建设指南.pdf',
    size: 'PDF'
  },
  {
    id: '42',
    name: '甘肃省《中药材生产质量管理规范》基地符合性',
    date: '2024-01-01',
    type: 'docx',
    filename: '甘肃省《中药材生产质量管理规范》基地符合性.docx',
    size: 'DOCX'
  },
  {
    id: '43',
    name: '甘肃省中药材GAP基地自评价申报书',
    date: '2024-01-01',
    type: 'docx',
    filename: '甘肃省中药材 GAP 基地自评价申报书.docx',
    size: 'DOCX'
  },
  {
    id: '44',
    name: '甘肃省中药材GAP基地现场核查评分表',
    date: '2024-01-01',
    type: 'docx',
    filename: '甘肃省中药材GAP基地现场核查评分表.doc',
    size: 'DOC'
  },
  {
    id: '45',
    name: '中药材GAP基地评价申报资料清单',
    date: '2024-01-01',
    type: 'docx',
    filename: '中药材GAP基地评价申报资料清单.doc',
    size: 'DOC'
  },
  // 广西政策文件
  {
    id: '46',
    name: '2023.6.28 广西中医药壮瑶医药振兴发展重大工程实施方案',
    date: '2023-06-28',
    type: 'docx',
    filename: '2023.6.28 广西中医药壮瑶医药振兴发展重大工程实施方案.docx',
    size: 'DOCX'
  },
  {
    id: '47',
    name: '广西壮族自治区规范中药材产地趁鲜切制加工指导意见（试行）',
    date: '2023-01-01',
    type: 'docx',
    filename: '附件1.广西壮族自治区规范中药材产地趁鲜切制加工指导意见（试行）.docx',
    size: 'DOCX'
  },
  {
    id: '48',
    name: '关于征求《广西规范中药材产地趁鲜切制加工指导意见（试行）》修改意见的函',
    date: '2023-01-01',
    type: 'pdf',
    filename: '关于征求《广西规范中药材产地趁鲜切制加工指导意见（试行）》修改意见的函.pdf',
    size: 'PDF'
  },
  // 贵州省政策文件
  {
    id: '49',
    name: '《贵州省推进中药材生产质量管理规范实施意见》政策解读',
    date: '2023-01-01',
    type: 'pdf',
    filename: '《贵州省推进中药材生产质量管理规范实施意见》政策解读.pdf',
    size: 'PDF'
  },
  {
    id: '50',
    name: '贵州省推进中药材生产质量管理规范实施意见',
    date: '2023-01-01',
    type: 'docx',
    filename: '贵州省推进中药材生产质量.docx',
    size: 'DOCX'
  },
  {
    id: '51',
    name: '省药品监管局等部门关于印发《贵州省推进中药材生产质量管理规范实施意见》的通知',
    date: '2023-01-01',
    type: 'pdf',
    filename: '省药品监管局 省农业农村厅 省工业和信息化厅 省中医药局 省林业局关于印发《贵州省推进中药材生产质量管理规范实施意见》的通知.pdf',
    size: 'PDF'
  },
  // 河北省政策文件
  {
    id: '52',
    name: '2023.9.20 河北省推进《中药材生产质量管理规范》实施意见',
    date: '2023-09-20',
    type: 'docx',
    filename: '2023-09-20河北省推进《中药材生产质量管理规范》实施意见.docx',
    size: 'DOCX'
  },
  {
    id: '53',
    name: '2023.11.14 河北省推进《中药材生产质量管理规范》',
    date: '2023-11-14',
    type: 'docx',
    filename: '2023.11.14河北省推进《中药材生产质量管理规范》.docx',
    size: 'DOCX'
  },
  {
    id: '54',
    name: '2024.4.12 中药材GAP自评报告报送程序',
    date: '2024-04-12',
    type: 'docx',
    filename: '2024-04-12中药材GAP自评报告报送程序.doc.doc',
    size: 'DOC'
  },
  {
    id: '55',
    name: '2024.4.12 中药材GAP自评报告材料清单',
    date: '2024-04-12',
    type: 'docx',
    filename: '2024-04-12中药材GAP自评报告材料清单.docx',
    size: 'DOCX'
  },
  // 河南省政策文件
  {
    id: '56',
    name: '2024.7.2 河南省贯彻落实《中药材生产质量管理规范》的实施意见',
    date: '2024-07-02',
    type: 'docx',
    filename: '2024-07-02 河南省药品监督管理局 河南省农业农村厅 河南省林业局 河南省卫生健康委员会关于印发河南省贯彻落实《中药材生产质量管理规范》的实施意见.docx',
    size: 'DOCX'
  },
  // 黑龙江省政策文件
  {
    id: '57',
    name: '2023.8.18 黑龙江省中医药管理局关于推动实施《中药材生产质量管理规范》的通告',
    date: '2023-08-18',
    type: 'docx',
    filename: '2023.8.18 黑龙江省中医药管理局关于推动实施《中药材生产质量管理规范》的通告.docx',
    size: 'DOCX'
  },
  {
    id: '58',
    name: '2023.11.8 黑龙江省药监局中药材GAP专家工作组名单（第一期）',
    date: '2023-11-08',
    type: 'docx',
    filename: '2023.11.8黑龙江省药监局中药材GAP专家工作组名单（第一期）.doc',
    size: 'DOC'
  },
  {
    id: '59',
    name: '2024.10.29 黑龙江省《中药材生产质量管理规范》基地符合性检查管理规程（试行）',
    date: '2024-10-29',
    type: 'docx',
    filename: '2024.10.29省局关于印发《黑龙江省〈中药材生产质量管理规范〉基地符合性检查管理规程（试行）》的通知.docx',
    size: 'DOCX'
  },
  {
    id: '60',
    name: '黑龙江省中药材GAP基地自评价申报书',
    date: '2024-01-01',
    type: 'docx',
    filename: '附件1 黑龙江省中药材GAP基地自评价申报书.doc',
    size: 'DOC'
  },
  {
    id: '61',
    name: '中药材GAP符合性（延伸检查）申报资料清单',
    date: '2024-01-01',
    type: 'docx',
    filename: '附件2 中药材GAP符合性（延伸检查）申报资料清单.doc',
    size: 'DOC'
  },
  {
    id: '62',
    name: '黑龙江省中药材GAP基地现场检查评分表',
    date: '2024-01-01',
    type: 'docx',
    filename: '附件3 黑龙江省中药材GAP基地现场检查评分表.doc',
    size: 'DOC'
  },
  // 湖南省政策文件
  {
    id: '63',
    name: '湖南省药品监督管理局关于推荐《中药材生产质量管理规范》专家工作组专家人选的函',
    date: '2025-01-01',
    type: 'pdf',
    filename: '湖南省药品监督管理局综合和规划财务处关于推荐《中药材生产质量管理规范》专家工作组专家人选的函（湘药监综财函〔2025〕1号）.pdf',
    size: 'PDF'
  },
  // 江苏省政策文件
  {
    id: '64',
    name: '江苏省中药材GAP监督实施检查要点及风险评定原则',
    date: '2024-01-01',
    type: 'docx',
    filename: '江苏省中药材GAP监督实施检查要点及风险评定原则.docx',
    size: 'DOCX'
  },
  {
    id: '65',
    name: '江苏中药材GAP符合性自评报告材料清单',
    date: '2024-01-01',
    type: 'docx',
    filename: '江苏中药材GAP符合性自评报告材料清单.docx',
    size: 'DOCX'
  },
  // 江西省政策文件
  {
    id: '66',
    name: '2023.8.29 江西省推进中药材生产质量管理规范示范建设实施细则',
    date: '2023-08-29',
    type: 'pdf',
    filename: '2023.8.29 江西省药品监督管理局关于印发《推进中药材生产质量管理规范示范建设实施细则》的通知.pdf',
    size: 'PDF'
  },
  {
    id: '67',
    name: '2023.9.12 江西省关于贯彻落实《中药材生产质量管理规范》实施意见的通知',
    date: '2023-09-12',
    type: 'pdf',
    filename: '2023.9.12江西省《关于贯彻落实(中药材生产质量管理规范实施意见》的通知.pdf',
    size: 'PDF'
  },
  {
    id: '68',
    name: '2024.3.8 江西省关于开展第二批中药材GAP示范建设重点企业和品种遴选工作的通知',
    date: '2024-03-08',
    type: 'pdf',
    filename: '2024.3.8 江西省药品监督管理局关于开展第二批中药材GAP示范建设重点企业和品种遴选工作的通知.pdf',
    size: 'PDF'
  },
  {
    id: '69',
    name: '2024.3.19 江西省药品监督管理局关于印发2024年江西省中药生产监管工作要点的通知',
    date: '2024-03-19',
    type: 'pdf',
    filename: '2024.3.19江西省药品监督管理局关于印发2024年江西省中药生产监管工作要点的通知.jpg',
    size: 'JPG'
  },
  {
    id: '70',
    name: '2024.7.15 关于公布江西省中药材GAP专家增补名单及省级中药材GAP检查员名单的通知',
    date: '2024-07-15',
    type: 'pdf',
    filename: '2024.7.15关于公布江西省中药材GAP专家增补名单及省级中药材GAP检查员名单的通知.jpg',
    size: 'JPG'
  },
  // 山东省政策文件
  {
    id: '71',
    name: '山东省实施中药材生产质量管理规范指导手册',
    date: '2024-01-01',
    type: 'docx',
    filename: '山东省实施中药材生产质量管理规范指导手册.docx',
    size: 'DOCX'
  },
  {
    id: '72',
    name: '《山东省实施中药材生产质量管理规范指导手册》（征求意见稿）专家解读',
    date: '2024-01-01',
    type: 'pdf',
    filename: '山东省药品监督管理局 意见征集 《山东省实施中药材生产质量管理规范指导手册》（征求意见稿）专家解读.pdf',
    size: 'PDF'
  },
  // 山西省政策文件
  {
    id: '73',
    name: '2025.7.2 山西省提升中药质量促进中医药产业高质量发展的若干措施',
    date: '2025-07-02',
    type: 'pdf',
    filename: '2025.7.2 «山西省提升中药质量促进中医药产业高质量发展的若干措施».pdf',
    size: 'PDF'
  },
  // 陕西省政策文件
  {
    id: '74',
    name: '陕西省中药材GAP基地申报流程图',
    date: '2024-01-01',
    type: 'pdf',
    filename: '附件二：陕西省中药材GAP基地申报流程图 (1).pdf',
    size: 'PDF'
  },
  {
    id: '75',
    name: '陕西省中药材GAP基地评价申报管理系统操作手册',
    date: '2024-01-01',
    type: 'pdf',
    filename: '附件一：陕西省中药材GAP基地评价申报管理系统-操作手册 (1).pdf',
    size: 'PDF'
  },
  {
    id: '76',
    name: '2024 陕药协发〔2024〕22号 关于公布陕西省中药材GAP基地评价申报管理系统操作手册及中药材GAP基地申报流程图的通知',
    date: '2024-01-01',
    type: 'pdf',
    filename: '陕药协发〔2024〕22号关于公布陕西省中药材GAP基地评价申报管理系统操作手册及中药材GAP基地申报流程图的通知 (1).pdf',
    size: 'PDF'
  },
  {
    id: '77',
    name: '2024 陕药协字〔2024〕20号 关于发布陕西省中药材GAP基地认定验收程序的通知',
    date: '2024-01-01',
    type: 'pdf',
    filename: '陕药协字〔2024〕20号关于发布陕西省中药材GAP基地认定验收程序的通知 (2).pdf',
    size: 'PDF'
  },
  // 四川省政策文件
  {
    id: '78',
    name: '2023.10.9 四川省推进《中药材生产质量管理规范》监督实施示范建设工作实施细则',
    date: '2023-10-09',
    type: 'pdf',
    filename: '2023.10.9《四川省推进〈中药材生产质量管理规范〉监督实施示范建设工作实施细则》的通知.pdf',
    size: 'PDF'
  },
  // 新疆自治区政策文件
  {
    id: '79',
    name: '新疆自治区推进《中药材生产质量管理规范》示范建设实施方案',
    date: '2023-01-01',
    type: 'pdf',
    filename: '《新疆自治区推进〈中药材生产质量管理规范〉示范建设实施方案.pdf',
    size: 'PDF'
  },
  // 云南省政策文件
  {
    id: '80',
    name: '2023.12.6 云南省中药材GAP基地评价管理办法',
    date: '2023-12-06',
    type: 'docx',
    filename: '2023.12.6云南省中药材GAP基地评价管理办法.docx',
    size: 'DOCX'
  },
  {
    id: '81',
    name: '2023.12.6 云南中药材GAP基地评价工作通知',
    date: '2023-12-06',
    type: 'pdf',
    filename: '2023.12.6云南中药材GAP基地评价工作通知.pdf',
    size: 'PDF'
  },
  {
    id: '82',
    name: '2023.10.19 云南省中药材GAP基地评价管理办法（试行）',
    date: '2023-10-19',
    type: 'pdf',
    filename: '2023-10-19关于印发《云南省中药材GAP基地评价管理办法（试行）》的通知(云农绿云农绿﹝2023﹞5号).pdf.pdf',
    size: 'PDF'
  },
  {
    id: '83',
    name: '2025.1.21 云南省财政支持中药材产业若干政策措施',
    date: '2025-01-21',
    type: 'pdf',
    filename: '2025.1.21 云南省财政厅等11部门关于印发《云南省财政支持中药材产业若干政策措施》的通知.pdf',
    size: 'PDF'
  },
  // 浙江省政策文件
  {
    id: '84',
    name: '浙江省中药材GAP相关公告',
    date: '2024-01-01',
    type: 'pdf',
    filename: '浙江省相关公告.pdf',
    size: 'PDF'
  },
  // 重庆市政策文件
  {
    id: '85',
    name: '2023.8.2 重庆市药品监督管理局实施中药材生产质量管理规范工作指导原则',
    date: '2023-08-02',
    type: 'docx',
    filename: '2023.8.2 《重庆市药品监督管理局 实施中药材生产质量管理规范工作指导原则》的通知.doc',
    size: 'DOC'
  },
  {
    id: '86',
    name: '2023.8.28 重庆市中药材生产质量管理规范延伸检查技术参考',
    date: '2023-08-28',
    type: 'docx',
    filename: '2023.8.28 重庆市中药材生产质量管理规范延伸检查技术参考.doc',
    size: 'DOC'
  },
  {
    id: '87',
    name: '重庆市中药材GAP延伸检查细则',
    date: '2023-08-28',
    type: 'pdf',
    filename: '重庆市延伸检查细则.xlsx',
    size: 'XLSX'
  }
]

// 判断是否为H5环境
const isH5 = () => getEnv() === ENV_TYPE.WEB

export default function PolicyPage() {
  const [activeYear, setActiveYear] = useState<string>('all')
  const [searchKeyword, setSearchKeyword] = useState<string>('')
  const [statsMap, setStatsMap] = useState<StatsMap>({})

  // 添加分享功能
  usePageShare({
    title: '政策法规 - 药通宝',
    path: '/pages/knowledge/policy/index'
  })

  // 加载统计数据
  useEffect(() => {
    loadStats()
  }, [])

  const loadStats = async () => {
    try {
      const itemIds = policyFiles.map(f => f.id)
      const res = await Network.request({
        url: '/api/knowledge/stats/batch',
        method: 'POST',
        data: { category: 'policy', itemIds }
      })
      if (res.data?.code === 200 && res.data?.data) {
        setStatsMap(res.data.data)
      }
    } catch (error) {
      console.error('加载统计数据失败:', error)
    }
  }

  // 获取年份列表
  const years = ['all', '2026', '2025', '2024', '2023', '2022']
  
  // 解析日期字符串为可排序的格式
  const parseDate = (dateStr: string): string => {
    const normalized = dateStr.replace(/\./g, '-')
    if (normalized.split('-').length === 2) {
      return `${normalized}-01`
    }
    return normalized
  }
  
  // 按年份和关键词筛选，然后按日期降序排序
  const filteredFiles = policyFiles
    .filter(file => {
      const yearMatch = activeYear === 'all' || file.date.startsWith(activeYear)
      const keywordMatch = searchKeyword === '' || 
        file.name.toLowerCase().includes(searchKeyword.toLowerCase())
      return yearMatch && keywordMatch
    })
    .sort((a, b) => {
      const dateA = parseDate(a.date)
      const dateB = parseDate(b.date)
      return dateB.localeCompare(dateA)
    })

  // 获取文件下载URL
  const getDownloadUrl = async (filename: string): Promise<string | null> => {
    try {
      const res = await Network.request({
        url: `/api/files/download-url/${encodeURIComponent(filename)}`
      })
      console.log('[policy] download url response:', res.data)
      if (res.data.code === 200 && res.data.data) {
        return res.data.data.url
      }
      return null
    } catch (error) {
      console.error('[policy] failed to get download url:', error)
      return null
    }
  }

  // 预览文件（在线打开）
  const handlePreview = async (file: PolicyFile) => {
    // 增加观看次数
    try {
      await Network.request({
        url: `/api/knowledge/stats/policy/${file.id}/view`,
        method: 'POST'
      })
      // 更新本地状态
      setStatsMap(prev => ({
        ...prev,
        [file.id]: {
          views: (prev[file.id]?.views || 0) + 1,
          downloads: prev[file.id]?.downloads || 0
        }
      }))
    } catch (error) {
      console.error('更新观看次数失败:', error)
    }

    // 获取文件下载URL
    const fileUrl = await getDownloadUrl(file.filename)
    if (!fileUrl) {
      Taro.showToast({ title: '文件不存在', icon: 'none' })
      return
    }
    
    console.log('[policy] opening file:', fileUrl)
    
    // H5端直接在新窗口打开
    if (isH5()) {
      window.open(fileUrl, '_blank')
    } else {
      // 小程序端下载后打开
      openDocument(file, fileUrl)
    }
  }

  // 下载文件
  const handleDownload = async (file: PolicyFile) => {
    // 增加下载次数
    try {
      await Network.request({
        url: `/api/knowledge/stats/policy/${file.id}/download`,
        method: 'POST'
      })
      // 更新本地状态
      setStatsMap(prev => ({
        ...prev,
        [file.id]: {
          views: prev[file.id]?.views || 0,
          downloads: (prev[file.id]?.downloads || 0) + 1
        }
      }))
    } catch (error) {
      console.error('更新下载次数失败:', error)
    }

    // 获取文件下载URL
    const fileUrl = await getDownloadUrl(file.filename)
    if (!fileUrl) {
      Taro.showToast({ title: '文件不存在', icon: 'none' })
      return
    }

    console.log('[policy] downloading file:', fileUrl)

    if (isH5()) {
      // H5端直接打开下载链接
      const link = document.createElement('a')
      link.href = fileUrl
      link.download = file.filename
      link.target = '_blank'
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
    } else {
      // 小程序端下载文件
      Taro.showLoading({ title: '下载中...' })
      try {
        const downloadRes = await Network.downloadFile({
          url: fileUrl
        })
        Taro.hideLoading()

        if (downloadRes.statusCode !== 200) {
          throw new Error(`下载失败: HTTP ${downloadRes.statusCode}`)
        }

        // 保存到本地
        const savedPath = await Taro.saveFile({
          tempFilePath: downloadRes.tempFilePath
        })
        Taro.showToast({ title: '下载成功', icon: 'success' })
        console.log('[policy] file saved:', savedPath)
      } catch (err) {
        Taro.hideLoading()
        console.error('下载文件失败:', err)

        // 根据错误类型显示不同的提示
        let message = '下载失败，请重试'
        if (err instanceof Error) {
          if (err.message.includes('404')) {
            message = '文件暂不可用，正在上传中，请稍后再试'
          } else if (err.message.includes('网络') || err.message.includes('timeout')) {
            message = '网络连接失败，请检查网络后重试'
          }
        }

        Taro.showToast({ title: message, icon: 'none', duration: 3000 })
      }
    }
  }

  // 打开文档（小程序端）
  const openDocument = async (file: PolicyFile, fileUrl: string) => {
    Taro.showLoading({ title: '下载中...' })
    
    try {
      const downloadRes = await Network.downloadFile({
        url: fileUrl
      })
      
      Taro.hideLoading()
      
      // 打开文档
      Taro.openDocument({
        filePath: downloadRes.tempFilePath,
        fileType: file.type === 'pdf' ? 'pdf' : 'docx',
        success: () => {
          console.log('打开文档成功')
        },
        fail: (err) => {
          console.error('打开文档失败:', err)
          Taro.showModal({
            title: '提示',
            content: `文件已下载，文件名：${file.name}.${file.type}`,
            showCancel: false
          })
        }
      })
    } catch (err) {
      Taro.hideLoading()
      console.error('下载文件失败:', err)
      
      Taro.showToast({ title: '下载失败，请重试', icon: 'none' })
    }
  }

  // 格式化数字显示
  const formatCount = (count: number): string => {
    if (count >= 10000) {
      return `${(count / 10000).toFixed(1)}万`
    }
    return count.toString()
  }

  return (
    <View className="policy-page">
      {/* 返回按钮 */}
      <BackButton />
      
      {/* 顶部标题区域 */}
      <View className="bg-gradient-to-r from-teal-600 to-green-500 px-4 py-6">
        <Text className="block text-white text-xl font-bold text-center">
          政策法规
        </Text>
        <Text className="block text-emerald-100 text-sm text-center mt-1">
          政策引领   行业规范
        </Text>
      </View>

      {/* 搜索栏 */}
      <View className="search-bar">
        <Text className="search-icon">🔍</Text>
        <Input
          className="search-input"
          type="text"
          placeholder="搜索政策法规..."
          value={searchKeyword}
          onInput={(e) => setSearchKeyword(e.detail.value)}
        />
        {searchKeyword && (
          <Text className="clear-icon" onClick={() => setSearchKeyword('')}>✕</Text>
        )}
      </View>

      {/* 年份筛选 */}
      <View className="year-filter">
        {years.map(year => (
          <View
            key={year}
            className={`year-item ${activeYear === year ? 'active' : ''}`}
            onClick={() => setActiveYear(year)}
          >
            <Text className="year-text">{year === 'all' ? '全部' : year + '年'}</Text>
          </View>
        ))}
      </View>

      {/* 文件列表 */}
      <ScrollView scrollY className="file-list">
        <View className="file-count">
          <Text className="folder-icon">📁</Text>
          <Text className="count-text">共 {filteredFiles.length} 个文件</Text>
        </View>

        {filteredFiles.map(file => {
          const stats = statsMap[file.id] || { views: 0, downloads: 0 }
          return (
            <View 
              key={file.id} 
              className="file-card"
            >
              <View className="file-card-content" onClick={() => handlePreview(file)}>
                <View className="file-icon">
                  <Text className="file-icon-text">{file.type === 'pdf' ? '📄' : '📝'}</Text>
                </View>
                
                <View className="file-info">
                  <Text className="file-name">{file.name}</Text>
                  <View className="file-meta">
                    <Text className="file-date">{file.date}</Text>
                    <Text className="file-type">{file.size}</Text>
                    <Text className="file-stats">👁 {formatCount(stats.views)}  ⬇ {formatCount(stats.downloads)}</Text>
                  </View>
                </View>
              </View>
              
              <View className="file-actions">
                <View 
                  className="action-btn download-btn"
                  onClick={(e) => { e.stopPropagation(); handleDownload(file); }}
                >
                  <Text className="action-btn-text">下载</Text>
                </View>
                <FavoriteButton
                  itemType="policy"
                  itemId={file.id}
                  itemData={{ id: file.id, name: file.name, date: file.date, type: file.type, filename: file.filename }}
                  size="small"
                />
              </View>
            </View>
          )
        })}

        {/* 空状态 */}
        {filteredFiles.length === 0 && (
          <View className="empty-state">
            <Text className="empty-text">暂无相关文件</Text>
          </View>
        )}
      </ScrollView>
    </View>
  )
}
