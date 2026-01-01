const { createServer } = require('http');
const { parse } = require('url');
const next = require('next');

const dev = process.env.NODE_ENV !== 'production';
const hostname = 'localhost';
const port = process.env.PORT || 3000;

const app = next({ dev, hostname, port });
const handle = app.getRequestHandler();

app.prepare().then(() => {
  // Start the scheduler in production
  if (!dev) {
    try {
      const { startScheduler } = require('./lib/scheduler');
      startScheduler();
    } catch (error) {
      console.error('Failed to start scheduler:', error);
    }
  }

  createServer(async (req, res) => {
    try {
      const parsedUrl = parse(req.url, true);
      await handle(req, res, parsedUrl);
    } catch (err) {
      console.error('Error occurred handling', req.url, err);
      res.statusCode = 500;
      res.end('internal server error');
    }
  })
    .once('error', (err) => {
      console.error(err);
      process.exit(1);
    })
    .listen(port, () => {
      console.log(`
╔════════════════════════════════════════════════════════════╗
║                                                            ║
║   🚀 YouTube Shorts AI Copilot                            ║
║                                                            ║
║   Server running at: http://${hostname}:${port}              ║
║                                                            ║
║   Features:                                                ║
║   ✅ AI Topic Recommendations                              ║
║   ✅ Content Analysis & Hook Scoring                       ║
║   ✅ Automated Scheduling                                  ║
║   ✅ YouTube Upload Integration                            ║
║   ✅ Performance Analytics                                 ║
║                                                            ║
╚════════════════════════════════════════════════════════════╝
      `);
    });
});
