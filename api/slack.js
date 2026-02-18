const { App, ExpressReceiver } = require('@slack/bolt');
const { google } = require('googleapis');

const receiver = new ExpressReceiver({
    signingSecret: process.env.SLACK_SIGNING_SECRET,
    processBeforeResponse: true,
});

const app = new App({
  token: process.env.SLACK_BOT_TOKEN,
  receiver,
});

app.command('/remember', async ({ ack, say }) => {
  await ack();

  try {
    const auth = new google.auth.OAuth2(
      process.env.GOOGLE_CLIENT_ID,
      process.env.GOOGLE_CLIENT_SECRET
    );
    auth.setCredentials({ refresh_token: process.env.GOOGLE_REFRESH_TOKEN });

    const photos = google.photoslibrary({ version: 'v1', auth });
    
    const res = await photos.mediaItems.search({
      resource: { albumId: process.env.GOOGLE_ALBUM_ID, pageSize: 10000 }
    });

    const items = res.data.mediaItems;
    const randomPhoto = items[Math.floor(Math.random() * items.length)];

    await say({
      text: "Reminisce about the greatest time of your life... :overglade:",
      attachments: [{
        image_url: `${randomPhoto.baseUrl}=w1024`,
        title: randomPhoto.filename
      }]
    });
  } catch (error) {
    console.error(error);
    await say("fetch error");
  }
});

module.exports = async (req, res) => {
  await receiver.start();
  return receiver.app(req, res);
};