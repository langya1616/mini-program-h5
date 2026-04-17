import { Controller, Post, Get, Put, Delete, Body, Query, Headers, UseInterceptors, UploadedFile } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import { UserService } from './user.service';

@Controller('user')
export class UserController {

  constructor(private readonly userService: UserService) {}

  /**
   * 微信登录
   */
  @Post('wechat-login')
  async wechatLogin(@Body() body: { code: string }) {
    const { code } = body;

    if (!code) {
      return {
        code: 400,
        msg: '登录code不能为空',
        data: null
      };
    }

    return await this.userService.wechatLogin(code);
  }

  /**
   * H5端模拟登录（仅用于测试）
   */
  @Post('h5-login')
  async h5Login(@Body() body: { phone: string }) {
    const { phone } = body;

    if (!phone || phone.length !== 11) {
      return {
        code: 400,
        msg: '请输入正确的手机号',
        data: null
      };
    }

    return await this.userService.h5Login(phone);
  }

  /**
   * 手机号快速验证登录（微信小程序）
   * 流程：
   * 1. 用户点击按钮，微信弹出手机号授权
   * 2. 前端获取 phoneCode 和 loginCode
   * 3. 后端通过 phoneCode 获取用户手机号
   * 4. 通过 loginCode 获取 openid
   * 5. 如果 openid 已绑定手机号，直接登录
   * 6. 如果未绑定，绑定手机号并登录
   */
  @Post('phone-login')
  async phoneLogin(@Body() body: { loginCode: string; phoneCode: string }) {
    const { loginCode, phoneCode } = body;

    if (!loginCode || !phoneCode) {
      return {
        code: 400,
        msg: '参数不完整',
        data: null
      };
    }

    return await this.userService.phoneLogin(loginCode, phoneCode);
  }

  /**
   * 检查是否可以自动登录
   * 如果用户的 openid 已绑定手机号，则可以直接登录
   */
  @Post('check-auto-login')
  async checkAutoLogin(@Body() body: { code: string }) {
    const { code } = body;

    if (!code) {
      return {
        code: 400,
        msg: 'code不能为空',
        data: null
      };
    }

    return await this.userService.checkAutoLogin(code);
  }

  /**
   * 发送验证码
   */
  @Post('send-code')
  async sendVerificationCode(@Body() body: { phone: string }) {
    const { phone } = body;

    if (!phone) {
      return {
        code: 400,
        msg: '手机号不能为空',
        data: null
      };
    }

    return await this.userService.sendVerificationCode(phone);
  }

  /**
   * 用户注册或登录
   */
  @Post('register')
  async registerOrLogin(@Body() body: { phone: string; verificationCode: string }) {
    const { phone, verificationCode } = body;

    if (!phone || !verificationCode) {
      return {
        code: 400,
        msg: '手机号和验证码不能为空',
        data: null
      };
    }

    return await this.userService.registerOrLogin(phone, verificationCode);
  }

  /**
   * 获取用户信息
   */
  @Get('info')
  async getUserInfo(@Headers('authorization') auth: string) {
    if (!auth) {
      return {
        code: 401,
        msg: '未授权',
        data: null
      };
    }

    try {
      const userId = parseInt(Buffer.from(auth, 'base64').toString().split('_')[0]);
      return await this.userService.getUserInfo(userId);
    } catch (error) {
      return {
        code: 401,
        msg: '授权失败',
        data: null
      };
    }
  }

  /**
   * 更新用户资料
   */
  @Put('profile')
  async updateProfile(
    @Headers('authorization') auth: string,
    @Body() body: {
      displayName?: string;
      avatarUrl?: string;
      companyName?: string;
      userType?: string;
      phone?: string;
      bio?: string;
    }
  ) {
    if (!auth) {
      return {
        code: 401,
        msg: '未授权',
        data: null
      };
    }

    let userId: number;
    try {
      userId = parseInt(Buffer.from(auth, 'base64').toString().split('_')[0]);
    } catch (parseError) {
      return {
        code: 401,
        msg: '授权失败',
        data: null
      };
    }

    try {
      console.log('[updateProfile] userId:', userId, 'body:', body);
      return await this.userService.updateProfile(userId, body);
    } catch (error: any) {
      console.error('[updateProfile] error:', error);
      // 处理数据库唯一约束冲突（电话号码已被占用）
      if (error.code === '23505' && error.constraint === 'users_phone_key') {
        return {
          code: 400,
          msg: '该手机号已被其他账号绑定',
          data: null
        };
      }
      return {
        code: 500,
        msg: '保存失败，请重试',
        data: null
      };
    }
  }

  /**
   * 记录查询
   */
  @Post('query-log')
  async logQuery(
    @Headers('authorization') auth: string,
    @Body() body: { queryType: string; queryParams: any }
  ) {
    if (!auth) {
      return {
        code: 401,
        msg: '未授权',
        data: null
      };
    }

    try {
      const userId = parseInt(Buffer.from(auth, 'base64').toString().split('_')[0]);
      await this.userService.logQuery(userId, body.queryType, body.queryParams);
      return {
        code: 200,
        msg: 'success',
        data: null
      };
    } catch (error) {
      return {
        code: 401,
        msg: '授权失败',
        data: null
      };
    }
  }

  /**
   * 检查查询次数限制
   */
  @Get('check-limit')
  async checkQueryLimit(@Headers('authorization') auth: string) {
    if (!auth) {
      return {
        code: 401,
        msg: '未授权',
        data: null
      };
    }

    try {
      const userId = parseInt(Buffer.from(auth, 'base64').toString().split('_')[0]);
      const result = await this.userService.checkQueryLimit(userId);

      return {
        code: 200,
        msg: 'success',
        data: result
      };
    } catch (error) {
      return {
        code: 401,
        msg: '授权失败',
        data: null
      };
    }
  }

  /**
   * 升级为会员
   */
  @Post('upgrade')
  async upgradeMembership(@Headers('authorization') auth: string) {
    if (!auth) {
      return {
        code: 401,
        msg: '未授权',
        data: null
      };
    }

    try {
      const userId = parseInt(Buffer.from(auth, 'base64').toString().split('_')[0]);
      return await this.userService.upgradeToMembership(userId);
    } catch (error) {
      return {
        code: 401,
        msg: '授权失败',
        data: null
      };
    }
  }

  /**
   * 上传头像
   */
  @Post('avatar')
  @UseInterceptors(FileInterceptor('file', {
    storage: memoryStorage(),
    limits: { fileSize: 2 * 1024 * 1024 } // 2MB limit
  }))
  async uploadAvatar(
    @Headers('authorization') auth: string,
    @UploadedFile() file: Express.Multer.File
  ) {
    if (!auth) {
      return {
        code: 401,
        msg: '未授权',
        data: null
      };
    }

    if (!file) {
      return {
        code: 400,
        msg: '没有收到文件',
        data: null
      };
    }

    try {
      const userId = parseInt(Buffer.from(auth, 'base64').toString().split('_')[0]);
      return await this.userService.uploadAvatar(userId, file);
    } catch (error) {
      console.error('[upload avatar] error:', error);
      return {
        code: 401,
        msg: '授权失败',
        data: null
      };
    }
  }

  /**
   * 注销账号
   */
  @Delete('account')
  async deleteAccount(@Headers('authorization') auth: string) {
    if (!auth) {
      return {
        code: 401,
        msg: '未授权',
        data: null
      };
    }

    let userId: number;
    try {
      userId = parseInt(Buffer.from(auth, 'base64').toString().split('_')[0]);
    } catch (parseError) {
      return {
        code: 401,
        msg: '授权失败',
        data: null
      };
    }

    try {
      console.log('[deleteAccount] userId:', userId);
      return await this.userService.deleteAccount(userId);
    } catch (error: any) {
      console.error('[deleteAccount] error:', error);
      return {
        code: 500,
        msg: '注销失败，请重试',
        data: null
      };
    }
  }
}
