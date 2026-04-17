#!/bin/bash

# 数据导出脚本
# 按表分别导出数据为 SQL INSERT 语句

DB_USER="postgres"
DB_HOST="localhost"
DB_NAME="postgres"
OUTPUT_DIR="deploy/backup/data"

# 创建输出目录
mkdir -p $OUTPUT_DIR

# 定义要导出的表（按大小顺序，先导出小表）
TABLES=(
  "activities"
  "popular_queries"
  "health_check"
  "xianxian_official_herbs"
  "yaoxie_batches"
  "pharmacopoeia_files"
  "knowledge_updates"
  "tasks"
  "industry_comments"
  "industry_likes"
  "user_profiles"
  "expert_articles"
  "verification_codes"
  "collection_schemes"
  "query_history"
  "query_logs"
  "trading_posts"
  "inquiries"
  "inquiry_items"
  "favorites"
  "stats"
  "herbs"
  "quotes"
  "knowledge_shares"
  "knowledge_stats"
  "suggestions"
  "market_prices"
  "tech_documents"
  "expert_courses"
  "industry_posts"
  "herb_productions"
  "xianxian_companies"
  "xianxian_herbs"
  "xianxian_herb_catalog"
  "yaoxie_items"
  "users"
)

# 导出函数
export_table() {
  local table=$1
  local output_file="$OUTPUT_DIR/${table}.sql"

  echo "导出表: $table"

  # 获取表结构
  echo "-- 表: $table" > $output_file
  echo "-- 导出时间: $(date)" >> $output_file

  # 获取列名
  columns=$(psql -h $DB_HOST -U $DB_USER -d $DB_NAME -t -c "SELECT string_agg(column_name, ', ') FROM information_schema.columns WHERE table_name = '$table' AND table_schema = 'public'")

  if [ -z "$columns" ]; then
    echo "警告: 表 $table 没有列，跳过"
    return
  fi

  # 导出数据为 COPY 格式
  echo "COPY $table ($columns) FROM stdin;" >> $output_file

  psql -h $DB_HOST -U $DB_USER -d $DB_NAME -c "\copy $table to stdout WITH CSV HEADER DELIMITER ',' QUOTE '"'"'"'" >> $output_file

  echo "\." >> $output_file

  echo "完成: $table ($(wc -l < $output_file) 行)"
}

# 批量导出（限制文件大小，避免过大）
for table in "${TABLES[@]}"; do
  export_table $table
done

echo ""
echo "所有数据导出完成！"
echo "输出目录: $OUTPUT_DIR"
echo "文件列表:"
ls -lh $OUTPUT_DIR/
