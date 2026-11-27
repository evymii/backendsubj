// Хүсэлт бүрийг "METHOD URL STATUS 12ms" хэлбэрээр хэвлэнэ
export function logger(req, res, next) {
  const start = Date.now();
  res.on('finish', () => {
    const ms = Date.now() - start;
    console.log(`${req.method} ${req.originalUrl} ${res.statusCode} ${ms}ms`);
  });
  next();
}
