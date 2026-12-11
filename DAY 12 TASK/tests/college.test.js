const request = require('supertest');
const app = require('../app.js');

test('college routes support create, read, update, and delete', async () => {
  const initialResponse = await request(app).get('/colleges');
  expect(initialResponse.statusCode).toBe(200);
  expect(Array.isArray(initialResponse.body)).toBe(true);

  const createResponse = await request(app)
    .post('/colleges')
    .send({ name: 'North College', city: 'Springfield' });

  expect(createResponse.statusCode).toBe(201);
  expect(createResponse.body.message).toBe('College created successfully');
  expect(createResponse.body.college).toMatchObject({
    name: 'North College',
    city: 'Springfield'
  });
  const { id } = createResponse.body.college;
  expect(typeof id).toBe('number');

  const readResponse = await request(app).get(`/colleges/${id}`);
  expect(readResponse.statusCode).toBe(200);
  expect(readResponse.body).toEqual(createResponse.body.college);

  const updateResponse = await request(app)
    .put(`/colleges/${id}`)
    .send({ name: 'Central College', city: 'Shelbyville' });

  expect(updateResponse.statusCode).toBe(200);
  expect(updateResponse.body.message).toBe('College updated successfully');
  expect(updateResponse.body.college).toEqual({
    id,
    name: 'Central College',
    city: 'Shelbyville'
  });

  const deleteResponse = await request(app).delete(`/colleges/${id}`);
  expect(deleteResponse.statusCode).toBe(200);
  expect(deleteResponse.body.message).toBe('College deleted successfully');
  expect(deleteResponse.body.college.id).toBe(id);

  const missingResponse = await request(app).get(`/colleges/${id}`);
  expect(missingResponse.statusCode).toBe(404);
  expect(missingResponse.body.error).toBe('College not found');
});

test('college routes reject missing names and invalid or unknown IDs', async () => {
  const createResponse = await request(app)
    .post('/colleges')
    .send({ city: 'Springfield' });
  expect(createResponse.statusCode).toBe(400);
  expect(createResponse.body.error).toBe('College name is required');

  const invalidIdResponse = await request(app).get('/colleges/not-an-id');
  expect(invalidIdResponse.statusCode).toBe(400);

  const missingId = 999999999;
  const updateResponse = await request(app)
    .put(`/colleges/${missingId}`)
    .send({ name: 'Unknown College' });
  expect(updateResponse.statusCode).toBe(404);

  const deleteResponse = await request(app).delete(`/colleges/${missingId}`);
  expect(deleteResponse.statusCode).toBe(404);
});