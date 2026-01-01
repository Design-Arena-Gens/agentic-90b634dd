# YouTube Shorts AI Copilot

AI-powered automation platform for YouTube Shorts creation, scheduling, and analytics.

## Features

### 🎯 Topic Recommendation
- Analyzes YouTube channel metrics (views, retention, comments)
- Searches web for trending Shorts topics
- Recommends topics optimized for growth with AI scoring
- Generates content scripts and captions

### 🎬 Content Creation
- Saves Shorts in "to post" folder
- AI-powered caption generation
- Hook scoring (1-10 scale)
- Retention prediction analysis
- Thumbnail suggestions
- Stock asset recommendations via web search

### 📅 Scheduling & Upload
- Schedule uploads while laptop is online
- Automatic YouTube publishing via API
- Auto-moves files from "to post" → "posted" after upload
- Background processing with cron jobs

### 📊 Analytics & Analysis
- Track retention and engagement per video
- Compare against web trends
- Drop-off point identification
- Comment sentiment analysis
- Performance insights and improvement suggestions

### 🔄 Iterative Improvement
- Post-video analysis for each upload
- AI-generated insights on drop-off points
- Recommendation updates based on performance
- Continuous loop: Create → Post → Analyze → Improve → Recommend

## Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

Copy `.env.example` to `.env` and fill in your credentials:

```bash
cp .env.example .env
```

Required variables:
- `YOUTUBE_API_KEY` - YouTube Data API key
- `YOUTUBE_CLIENT_ID` - OAuth2 client ID
- `YOUTUBE_CLIENT_SECRET` - OAuth2 client secret
- `OPENAI_API_KEY` - OpenAI API key for AI features
- `TO_POST_FOLDER` - Absolute path to your "to post" folder
- `POSTED_FOLDER` - Absolute path to your "posted" folder

Optional:
- `SERP_API_KEY` - For web search trending topics

### 3. Run Development Server

```bash
npm run dev
```

Or with Node.js custom server:

```bash
node server.js
```

### 4. Run in Production

```bash
npm run build
npm start
```

## Usage

### Local Operation
The app runs locally on your machine and only works while your laptop is ON. The scheduler checks every minute for pending uploads.

### Workflow

1. **Get Recommendations**
   - Open the app → Topic Recommendations tab
   - Click "Refresh" to get AI-powered topic suggestions
   - Click "Create Short" to generate a script

2. **Create Content**
   - Use the generated script to create your Short
   - Save the video file to your `TO_POST_FOLDER`
   - The app will automatically detect it

3. **Analyze & Schedule**
   - Go to Content Manager tab
   - Click "Analyze" to get hook score, retention prediction, and caption
   - Go to Schedule & Upload tab
   - Schedule the video for automatic upload

4. **Monitor Performance**
   - After upload, check Analytics tab
   - Review retention, engagement, and AI insights
   - Use insights to improve future content

## API Endpoints

- `GET /api/recommendations/topics` - Get AI topic recommendations
- `GET /api/content/list` - List videos in to-post and posted folders
- `POST /api/content/analyze` - Analyze video for hook score and retention
- `POST /api/content/generate` - Generate content script from topic
- `POST /api/scheduler/schedule` - Schedule video upload
- `POST /api/youtube/upload` - Upload video to YouTube
- `GET /api/analytics/videos` - Get video analytics
- `GET /api/channel/stats` - Get channel statistics

## Folder Structure

```
youtube-shorts-ai-copilot/
├── app/
│   ├── api/              # API routes
│   ├── globals.css       # Global styles
│   ├── layout.tsx        # Root layout
│   └── page.tsx          # Main page
├── components/
│   ├── TopicRecommendations.tsx
│   ├── ContentManager.tsx
│   ├── Scheduler.tsx
│   └── Analytics.tsx
├── lib/
│   └── scheduler.ts      # Background scheduler
├── server.js             # Custom server with scheduler
└── package.json
```

## Technologies

- **Next.js 14** - React framework
- **TypeScript** - Type safety
- **Tailwind CSS** - Styling
- **OpenAI GPT-4** - AI recommendations and analysis
- **Google YouTube API** - Video uploads and analytics
- **Recharts** - Analytics visualization
- **node-cron** - Scheduled tasks

## Notes

- Uploads only work while laptop is online
- Scheduler runs every minute checking for pending uploads
- Files automatically move from to-post → posted after successful upload
- All analysis and recommendations use AI for maximum accuracy
- Web search integration helps identify trending topics

## Future Enhancements

- Cloud execution for uploads even when offline
- Advanced retention heatmaps
- A/B testing for thumbnails and hooks
- Automated video editing from scripts
- Multi-channel support
- Team collaboration features

## License

MIT
