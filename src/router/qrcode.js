// routes/qrcode.js
const express = require('express');
const router = express.Router();
const QRCode = require('qrcode');
const { v4: uuidv4 } = require('uuid');
const db = require('../db'); // 数据库连接

// 生成系统唯一二维码
router.post('/generate-registration-qrcode', async (req, res) => {
  try {
    const { systemName, expireDays = 30 } = req.body;
    
    // 生成唯一标识
    const uniqueToken = uuidv4();
    const expireTime = new Date();
    expireTime.setDate(expireTime.getDate() + expireDays);
    
    // 保存到数据库
    const qrcodeData = {
      token: uniqueToken,
      type: 'registration_qrcode',
      created_by: req.user.id, // 当前管理员ID
      created_at: new Date(),
      expire_at: expireTime,
      status: 'active',
      scan_count: 0
    };
    
    await db.collection('qrcodes').insertOne(qrcodeData);
    
    // 生成二维码访问URL
    const baseUrl = process.env.BASE_URL || 'http://localhost:3000';
    const qrcodeUrl = `${baseUrl}/registration/${uniqueToken}`;
    
    // 生成二维码图片（Base64）
    const qrCodeImage = await QRCode.toDataURL(qrcodeUrl, {
      errorCorrectionLevel: 'H',
      margin: 2,
      width: 300,
      color: {
        dark: '#000000',
        light: '#FFFFFF'
      }
    });
    
    res.json({
      code: 200,
      data: {
        token: uniqueToken,
        qrcodeUrl: qrcodeUrl,
        qrcodeImage: qrCodeImage,
        expireAt: expireTime
      },
      message: '二维码生成成功'
    });
  } catch (error) {
    console.error('生成二维码失败:', error);
    res.status(500).json({ code: 500, message: '生成二维码失败' });
  }
});

// 获取二维码信息
router.get('/qrcode-info/:token', async (req, res) => {
  try {
    const { token } = req.params;
    
    const qrcode = await db.collection('qrcodes').findOne({ token });
    
    if (!qrcode) {
      return res.status(404).json({ code: 404, message: '二维码不存在' });
    }
    
    if (qrcode.status !== 'active') {
      return res.status(400).json({ code: 400, message: '二维码已失效' });
    }
    
    if (new Date() > new Date(qrcode.expire_at)) {
      await db.collection('qrcodes').updateOne(
        { token },
        { $set: { status: 'expired' } }
      );
      return res.status(400).json({ code: 400, message: '二维码已过期' });
    }
    
    // 更新扫描次数
    await db.collection('qrcodes').updateOne(
      { token },
      { $inc: { scan_count: 1 } }
    );
    
    res.json({
      code: 200,
      data: qrcode,
      message: '获取成功'
    });
  } catch (error) {
    res.status(500).json({ code: 500, message: '获取失败' });
  }
});

module.exports = router;