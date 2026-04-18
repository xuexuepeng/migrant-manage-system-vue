// routes/submission.js
const express = require('express');
const router = express.Router();
const multer = require('multer');
const db = require('../db');

// 配置文件上传
const storage = multer.diskStorage({
  destination: './uploads/',
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + '.' + file.originalname.split('.').pop());
  }
});
const upload = multer({ storage: storage });

// 获取申报表单配置
router.get('/form-config/:token', async (req, res) => {
  try {
    const { token } = req.params;
    
    // 验证二维码有效性
    const qrcode = await db.collection('qrcodes').findOne({ token });
    if (!qrcode || qrcode.status !== 'active' || new Date() > new Date(qrcode.expire_at)) {
      return res.status(400).json({ code: 400, message: '二维码无效或已过期' });
    }
    
    // 获取系统配置的表单字段
    const formConfig = await db.collection('form_configs').findOne({ 
      type: 'online_submission' 
    });
    
    res.json({
      code: 200,
      data: {
        fields: formConfig?.fields || defaultFormFields,
        token: token
      },
      message: '获取成功'
    });
  } catch (error) {
    res.status(500).json({ code: 500, message: '获取表单配置失败' });
  }
});

// 提交申报信息
router.post('/submit', upload.array('attachments', 5), async (req, res) => {
  try {
    const { token, formData } = JSON.parse(req.body.data);
    const files = req.files;
    
    // 验证二维码
    const qrcode = await db.collection('qrcodes').findOne({ token });
    if (!qrcode || qrcode.status !== 'active') {
      return res.status(400).json({ code: 400, message: '二维码无效' });
    }
    
    // 检查是否已提交过（可选，根据业务需求）
    const existingSubmission = await db.collection('submissions').findOne({
      qrcode_token: token,
      submitter_openid: req.body.openid // 如果有微信openid
    });
    
    if (existingSubmission) {
      return res.status(400).json({ code: 400, message: '您已提交过申报信息' });
    }
    
    // 保存提交数据
    const submission = {
      qrcode_token: token,
      form_data: formData,
      attachments: files.map(file => ({
        filename: file.filename,
        originalName: file.originalname,
        path: file.path,
        size: file.size,
        uploadTime: new Date()
      })),
      status: 'pending', // pending, reviewing, approved, rejected
      submitter_info: {
        openid: req.body.openid,
        ip: req.ip,
        userAgent: req.headers['user-agent']
      },
      submitted_at: new Date(),
      updated_at: new Date(),
      review_history: []
    };
    
    const result = await db.collection('submissions').insertOne(submission);
    
    // 更新二维码的提交计数
    await db.collection('qrcodes').updateOne(
      { token },
      { $inc: { submission_count: 1 } }
    );
    
    // 触发审核流程
    await triggerAuditProcess(result.insertedId);
    
    res.json({
      code: 200,
      data: {
        submissionId: result.insertedId,
        status: 'pending'
      },
      message: '提交成功，等待审核'
    });
  } catch (error) {
    console.error('提交失败:', error);
    res.status(500).json({ code: 500, message: '提交失败，请重试' });
  }
});

// 审核流程
async function triggerAuditProcess(submissionId) {
  // 创建审核任务
  await db.collection('audit_tasks').insertOne({
    submission_id: submissionId,
    status: 'pending',
    created_at: new Date(),
    assignees: [], // 分配审核人员
    deadline: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7天期限
  });
  
  // 发送通知给审核人员
  // await sendNotificationToAuditors(submissionId);
}

// 获取提交记录详情
router.get('/submission/:id', async (req, res) => {
  try {
    const submission = await db.collection('submissions').findOne({
      _id: require('mongodb').ObjectId(req.params.id)
    });
    
    if (!submission) {
      return res.status(404).json({ code: 404, message: '记录不存在' });
    }
    
    res.json({
      code: 200,
      data: submission,
      message: '获取成功'
    });
  } catch (error) {
    res.status(500).json({ code: 500, message: '获取失败' });
  }
});

module.exports = router;