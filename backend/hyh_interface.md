# hyh_interface.md

> 每次创建或修改接口后在此追加：接口路径 | HTTP 方法 | 请求参数 | 响应格式 | 修改时间。

## GET /api/health

- 接口路径：`/api/health`
- HTTP 方法：`GET`
- 请求参数：无
- 响应格式：

```json
{
  "code": 0,
  "msg": "服务运行正常",
  "data": {
    "hyh_service": "hyh-backend",
    "hyh_version": "1.0.0",
    "hyh_port": 8519,
    "hyh_time": "2026-11-20T06:00:00.000Z"
  }
}
```

- 修改时间：2026-11-20
