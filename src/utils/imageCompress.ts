import Taro from '@tarojs/taro'

/**
 * 图片压缩配置
 */
export interface CompressConfig {
  /** 最大文件大小（字节），默认 1MB */
  maxSize: number
  /** 最大宽度，默认 1920 */
  maxWidth: number
  /** 初始压缩质量（0-100），默认 80 */
  quality: number
  /** 最低压缩质量（0-100），默认 40 */
  minQuality: number
  /** 是否允许选择原图超过限制的图片，默认 false */
  allowOversize: boolean
}

/**
 * 压缩结果
 */
export interface CompressResult {
  /** 压缩后的临时文件路径 */
  tempFilePath: string
  /** 压缩后的大小（字节） */
  size: number
  /** 原始大小（字节） */
  originalSize: number
  /** 是否进行了压缩 */
  compressed: boolean
}

/**
 * 默认压缩配置
 * 目标：将图片压缩至 1MB 以内
 */
const DEFAULT_CONFIG: CompressConfig = {
  maxSize: 1 * 1024 * 1024, // 1MB
  maxWidth: 1920,
  quality: 80,
  minQuality: 40,
  allowOversize: false
}

/**
 * 压缩单张图片
 * @param filePath 原始图片路径
 * @param config 压缩配置
 * @returns 压缩结果
 */
export async function compressImage(
  filePath: string,
  config: Partial<CompressConfig> = {}
): Promise<CompressResult> {
  const cfg = { ...DEFAULT_CONFIG, ...config }
  
  // 获取原始文件信息
  const fileInfoResult = await Taro.getFileInfo({ filePath })
  if ('errMsg' in fileInfoResult && fileInfoResult.errMsg.includes('fail')) {
    throw new Error('获取文件信息失败')
  }
  const fileInfo = fileInfoResult as Taro.getFileInfo.SuccessCallbackResult
  const originalSize = fileInfo.size
  const originalSizeMB = originalSize / 1024 / 1024
  
  console.log(`[compressImage] 原始图片大小: ${originalSizeMB.toFixed(2)}MB`)
  
  // 检查原始文件大小是否超过 5MB
  if (originalSize > 5 * 1024 * 1024 && !cfg.allowOversize) {
    throw new Error('图片大小超过5MB限制，请选择较小的图片')
  }
  
  // 如果文件已经小于目标大小，直接返回
  if (originalSize <= cfg.maxSize) {
    console.log(`[compressImage] 图片已小于${cfg.maxSize / 1024 / 1024}MB，无需压缩`)
    return {
      tempFilePath: filePath,
      size: originalSize,
      originalSize,
      compressed: false
    }
  }
  
  // 开始压缩
  let currentPath = filePath
  let currentQuality = cfg.quality
  let currentWidth = cfg.maxWidth
  let compressedSize = originalSize
  let attempts = 0
  const maxAttempts = 5 // 最多尝试5次压缩
  
  while (compressedSize > cfg.maxSize && attempts < maxAttempts && currentQuality >= cfg.minQuality) {
    attempts++
    console.log(`[compressImage] 第${attempts}次压缩，质量: ${currentQuality}，宽度: ${currentWidth}`)
    
    try {
      const compressResult = await Taro.compressImage({
        src: currentPath,
        quality: currentQuality,
        compressedWidth: currentWidth
      })
      
      currentPath = compressResult.tempFilePath
      
      // 获取压缩后的大小
      const compressedInfo = await Taro.getFileInfo({ filePath: currentPath })
      if ('errMsg' in compressedInfo && compressedInfo.errMsg.includes('fail')) {
        throw new Error('获取压缩后文件信息失败')
      }
      const info = compressedInfo as Taro.getFileInfo.SuccessCallbackResult
      compressedSize = info.size
      
      console.log(`[compressImage] 压缩后大小: ${(compressedSize / 1024 / 1024).toFixed(2)}MB`)
      
      // 如果还大于目标，继续降低质量和宽度
      if (compressedSize > cfg.maxSize) {
        currentQuality = Math.max(cfg.minQuality, currentQuality - 15)
        currentWidth = Math.max(800, currentWidth - 300)
      }
    } catch (error) {
      console.error(`[compressImage] 压缩失败:`, error)
      break
    }
  }
  
  const finalSizeMB = compressedSize / 1024 / 1024
  console.log(`[compressImage] 最终大小: ${finalSizeMB.toFixed(2)}MB，压缩率: ${((1 - compressedSize / originalSize) * 100).toFixed(1)}%`)
  
  return {
    tempFilePath: currentPath,
    size: compressedSize,
    originalSize,
    compressed: compressedSize < originalSize
  }
}

/**
 * 选择并压缩图片
 * @param options 选择图片选项
 * @returns 压缩后的图片路径数组
 */
export async function chooseAndCompressImages(
  options: {
    /** 最多选择的图片数量，默认 1 */
    count?: number
    /** 图片来源，默认 ['album', 'camera'] */
    sourceType?: ('album' | 'camera')[]
    /** 压缩配置 */
    compressConfig?: Partial<CompressConfig>
  } = {}
): Promise<CompressResult[]> {
  const { count = 1, sourceType = ['album', 'camera'], compressConfig = {} } = options
  const cfg = { ...DEFAULT_CONFIG, ...compressConfig }
  
  // 选择图片
  const chooseResult = await Taro.chooseImage({
    count,
    sizeType: ['original'], // 选择原图，后续手动压缩
    sourceType
  })
  
  if (!chooseResult.tempFilePaths || chooseResult.tempFilePaths.length === 0) {
    return []
  }
  
  const results: CompressResult[] = []
  
  for (const filePath of chooseResult.tempFilePaths) {
    try {
      // 先获取文件信息检查大小
      const fileInfoResult = await Taro.getFileInfo({ filePath })
      if ('errMsg' in fileInfoResult && fileInfoResult.errMsg.includes('fail')) {
        console.error('[chooseAndCompressImages] 获取文件信息失败')
        continue
      }
      const fileInfo = fileInfoResult as Taro.getFileInfo.SuccessCallbackResult
      
      // 检查是否超过 5MB
      if (fileInfo.size > 5 * 1024 * 1024) {
        Taro.showToast({ title: '单张图片不能超过5MB', icon: 'none' })
        continue
      }
      
      Taro.showLoading({ title: `处理中...(${results.length + 1}/${chooseResult.tempFilePaths.length})` })
      
      const result = await compressImage(filePath, cfg)
      results.push(result)
    } catch (error) {
      console.error('[chooseAndCompressImages] 处理图片失败:', error)
      const errorMessage = error instanceof Error ? error.message : '处理图片失败'
      Taro.showToast({ title: errorMessage, icon: 'none' })
    }
  }
  
  Taro.hideLoading()
  
  return results
}

/**
 * 格式化文件大小显示
 */
export function formatFileSize(bytes: number): string {
  if (bytes < 1024) {
    return `${bytes}B`
  } else if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)}KB`
  } else {
    return `${(bytes / 1024 / 1024).toFixed(2)}MB`
  }
}
