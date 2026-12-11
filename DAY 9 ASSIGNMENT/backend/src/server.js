const config = require('./config/env');
const { createApp } = require('./app');

const app = createApp();

app.listen(config.port, () => {
  console.log(`AI Chatbot backend listening on http://localhost:${config.port}`);
});
