import assert from 'node:assert/strict';
import {after, before, test} from 'node:test';
import {startTestServer} from './support/app-server.js';

let app;
before(async () => { app = await startTestServer(); });
after(async () => { await app.stop(); });

// --- Chỗ bỏ trống 1: Hủy "các buổi còn lại" (scope: 'following') — Đặc tả mục 3.3, 4.4, 5.6 ---

test('hủy các buổi còn lại từ giữa chuỗi giữ nguyên buổi trước và hủy từ buổi chọn trở đi', async () => {
  const created = await app.book({
    date: '2099-07-06',
    title: 'Giao ban sáng',
    repeatWeekly: true,
    weeks: 3,
  });
  assert.equal(created.status, 201);

  const series = (await app.listBookings())
    .filter((item) => item.seriesId === created.body.seriesId)
    .sort((a, b) => a.date.localeCompare(b.date));
  assert.equal(series.length, 3);

  const cancelRes = await app.api(`/api/bookings/${series[1].id}/cancel`, 'PATCH', {scope: 'following'});
  assert.equal(cancelRes.status, 200);
  assert.deepEqual(cancelRes.body.cancelledIds, [series[1].id, series[2].id]);

  const updated = (await app.listBookings())
    .filter((item) => item.seriesId === created.body.seriesId)
    .sort((a, b) => a.date.localeCompare(b.date));
  assert.equal(updated.length, 3);
  assert.equal(updated[0].status, 'booked');
  assert.equal(updated[1].status, 'cancelled');
  assert.equal(updated[2].status, 'cancelled');
});

test('hủy các buổi còn lại khi một buổi phía sau đã bị hủy lẻ trước đó không gây lỗi', async () => {
  const created = await app.book({
    date: '2099-07-27',
    title: 'Đồng bộ nhóm',
    repeatWeekly: true,
    weeks: 3,
  });
  assert.equal(created.status, 201);

  const series = (await app.listBookings())
    .filter((item) => item.seriesId === created.body.seriesId)
    .sort((a, b) => a.date.localeCompare(b.date));

  assert.equal((await app.api(`/api/bookings/${series[2].id}/cancel`, 'PATCH', {scope: 'single'})).status, 200);

  const cancelRest = await app.api(`/api/bookings/${series[1].id}/cancel`, 'PATCH', {scope: 'following'});
  assert.equal(cancelRest.status, 200);
  assert.deepEqual(cancelRest.body.cancelledIds, [series[1].id]);

  const updated = (await app.listBookings())
    .filter((item) => item.seriesId === created.body.seriesId)
    .sort((a, b) => a.date.localeCompare(b.date));
  assert.equal(updated[0].status, 'booked');
  assert.equal(updated[1].status, 'cancelled');
  assert.equal(updated[2].status, 'cancelled');
});

// --- Chỗ bỏ trống 2: Đặt các tuần còn trống (skipConflicts: true) & trùng toàn bộ tuần — Đặc tả mục 3.1, 5.2, 5.3 ---

test('trùng một phần và chọn skipConflicts=true thì chỉ lưu các tuần còn trống, không ghi đè lịch chặn', async () => {
  assert.equal((await app.book({date: '2099-08-10', title: 'Lịch chặn giữa'})).status, 201);

  const response = await app.book({
    date: '2099-08-03',
    title: 'Chuỗi bỏ tuần trùng',
    repeatWeekly: true,
    weeks: 3,
    skipConflicts: true,
  });
  assert.equal(response.status, 201);
  assert.equal(response.body.createdCount, 2);
  assert.deepEqual(response.body.dates, ['2099-08-03', '2099-08-17']);

  const all = await app.listBookings();
  const createdItems = all.filter((item) => item.title === 'Chuỗi bỏ tuần trùng');
  assert.equal(createdItems.length, 2);
  assert.ok(createdItems.every((item) => item.seriesId === response.body.seriesId && item.status === 'booked'));

  const blocker = all.find((item) => item.title === 'Lịch chặn giữa');
  assert.equal(blocker.date, '2099-08-10');
  assert.equal(blocker.status, 'booked');
});

test('trùng toàn bộ các tuần thì báo lỗi 409, không cho skipConflicts và không tạo bản ghi nào', async () => {
  assert.equal((await app.book({date: '2099-09-07', title: 'Chặn tuần 1'})).status, 201);
  assert.equal((await app.book({date: '2099-09-14', title: 'Chặn tuần 2'})).status, 201);

  const response = await app.book({
    date: '2099-09-07',
    title: 'Chuỗi trùng hết',
    repeatWeekly: true,
    weeks: 2,
    skipConflicts: true,
  });
  assert.equal(response.status, 409);
  assert.notEqual(response.body.partialConflict, true);
  assert.equal((await app.listBookings()).filter((item) => item.title === 'Chuỗi trùng hết').length, 0);
});

// --- Chỗ bỏ trống 3: Phạm vi số tuần lặp (2..12 và phải là số nguyên) — Đặc tả mục 4.1 ---

test('số tuần lặp nhỏ hơn 2 bị từ chối với 400 và không tạo lịch', async () => {
  const response = await app.book({
    date: '2099-10-05',
    title: 'Lặp 1 tuần',
    repeatWeekly: true,
    weeks: 1,
  });
  assert.equal(response.status, 400);
  assert.equal((await app.listBookings()).filter((item) => item.title === 'Lặp 1 tuần').length, 0);
});

test('số tuần lặp lớn hơn 12 bị từ chối với 400 và không tạo lịch', async () => {
  const response = await app.book({
    date: '2099-10-12',
    title: 'Lặp 13 tuần',
    repeatWeekly: true,
    weeks: 13,
  });
  assert.equal(response.status, 400);
  assert.equal((await app.listBookings()).filter((item) => item.title === 'Lặp 13 tuần').length, 0);
});

test('số tuần lặp không phải số nguyên bị từ chối với 400 và không tạo lịch', async () => {
  const response = await app.book({
    date: '2099-10-19',
    title: 'Lặp 3.5 tuần',
    repeatWeekly: true,
    weeks: 3.5,
  });
  assert.equal(response.status, 400);
  assert.equal((await app.listBookings()).filter((item) => item.title === 'Lặp 3.5 tuần').length, 0);
});
