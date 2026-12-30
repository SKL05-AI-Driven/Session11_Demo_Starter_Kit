import test from 'node:test';
import assert from 'node:assert/strict';
import { startApp } from './helper.js';

const NOW = '2030-01-15T10:00';

test('Tiêu chí 1: hủy lịch chưa bắt đầu ở ngày sau thì được (mã 200, lịch thành "Đã hủy")', async (t) => {
  const app = await startApp(t, NOW);
  const created = await app.book('2030-01-16', '09:00', '10:00');
  assert.equal(created.status, 201);

  const res = await app.cancel(created.body.id);
  assert.equal(res.status, 200);
  assert.equal(res.body.status, 'Đã hủy');

  const [booking] = await app.list();
  assert.equal(booking.status, 'Đã hủy');
});

test('Tiêu chí 1: hủy lịch cùng ngày nhưng chưa bắt đầu thì được (mã 200, lịch thành "Đã hủy")', async (t) => {
  const app = await startApp(t, NOW);
  const created = await app.book('2030-01-15', '10:01', '11:00');
  assert.equal(created.status, 201);

  const res = await app.cancel(created.body.id);
  assert.equal(res.status, 200);
  assert.equal(res.body.status, 'Đã hủy');

  const [booking] = await app.list();
  assert.equal(booking.status, 'Đã hủy');
});

test('Tiêu chí 2: hủy lịch ngày trước đã qua bị từ chối (mã 409, lịch vẫn "Đã đặt")', async (t) => {
  const app = await startApp(t, NOW);
  const created = await app.book('2030-01-14', '09:00', '10:00');
  assert.equal(created.status, 201);

  const res = await app.cancel(created.body.id);
  assert.equal(res.status, 409);

  const [booking] = await app.list();
  assert.equal(booking.status, 'Đã đặt');
});

test('Tiêu chí 2: hủy lịch cùng ngày đã qua giờ bắt đầu bị từ chối (mã 409, lịch vẫn "Đã đặt")', async (t) => {
  const app = await startApp(t, NOW);
  const created = await app.book('2030-01-15', '08:00', '09:00');
  assert.equal(created.status, 201);

  const res = await app.cancel(created.body.id);
  assert.equal(res.status, 409);

  const [booking] = await app.list();
  assert.equal(booking.status, 'Đã đặt');
});

test('Tiêu chí 3: hủy lịch bắt đầu đúng lúc này bị từ chối (mã 409, lịch vẫn "Đã đặt")', async (t) => {
  const app = await startApp(t, NOW);
  const created = await app.book('2030-01-15', '10:00', '11:00');
  assert.equal(created.status, 201);

  const res = await app.cancel(created.body.id);
  assert.equal(res.status, 409);

  const [booking] = await app.list();
  assert.equal(booking.status, 'Đã đặt');
});
