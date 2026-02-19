'use strict';

const app = require('./src/app');

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`blipPet Taxi Egypt server running on http://localhost:${PORT}`);
});
