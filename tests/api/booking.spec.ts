import { test, expect } from '@playwright/test';
import { BookerClient, buildBooking, type BookingPayload } from '../../api/BookerClient';

/**
 * Restful-Booker API tests.
 * Test data is isolated (unique payload per test) and every created booking
 * is deleted in afterEach so the demo DB stays clean.
 */
test.describe('restful-booker booking api', () => {
  let client: BookerClient;
  const createdIds: number[] = [];

  test.beforeEach(async ({ request }) => {
    client = new BookerClient(request);
    await client.createToken();
  });

  test.afterEach(async () => {
    // cleanup any booking created by the test
    for (const id of createdIds.splice(0)) {
      const res = await client.deleteBooking(id);
      expect(res.status()).toBe(201);
    }
  });

  test('creates a booking and can retrieve it', { tag: ['@smoke', '@api'] }, async () => {
    const payload = buildBooking();
    const { response, id, booking } = await client.createBooking(payload);

    expect(response.status()).toBe(200);
    expect(id).toBeGreaterThan(0);
    // structure and important fields of the created booking
    expect(booking.firstname).toBe(payload.firstname);
    expect(booking.lastname).toBe(payload.lastname);
    expect(booking.totalprice).toBe(payload.totalprice);
    expect(booking.depositpaid).toBe(payload.depositpaid);
    expect(booking.bookingdates).toEqual(payload.bookingdates);
    createdIds.push(id);

    const get = await client.getBooking(id);
    expect(get.status()).toBe(200);
    const body = (await get.json()) as BookingPayload;
    expect(body.firstname).toBe(payload.firstname);
    expect(body.bookingdates.checkin).toBe('2027-01-01');
  });

  test('fully updates a booking with PUT', { tag: ['@regression', '@api'] }, async () => {
    const { id } = await client.createBooking(buildBooking());
    createdIds.push(id);

    const updated = buildBooking({ firstname: 'Updated', totalprice: 999 });
    const res = await client.updateBooking(id, updated);
    expect(res.status()).toBe(200);

    const get = await client.getBooking(id);
    const body = (await get.json()) as BookingPayload;
    expect(body.firstname).toBe('Updated');
    expect(body.totalprice).toBe(999);
  });

  test('partially updates a booking with PATCH', { tag: ['@regression', '@api'] }, async () => {
    const payload = buildBooking();
    const { id } = await client.createBooking(payload);
    createdIds.push(id);

    const res = await client.partialUpdateBooking(id, { firstname: 'PatchName' });
    expect(res.status()).toBe(200);

    const body = (await (await client.getBooking(id)).json()) as BookingPayload;
    expect(body.firstname).toBe('PatchName');
    // untouched fields keep their original values
    expect(body.lastname).toBe(payload.lastname);
    expect(body.totalprice).toBe(payload.totalprice);
  });

  test('deletes a booking and it no longer exists', { tag: ['@smoke', '@api'] }, async () => {
    const { id } = await client.createBooking(buildBooking());

    const del = await client.deleteBooking(id);
    expect(del.status()).toBe(201);

    const get = await client.getBooking(id);
    expect(get.status()).toBe(404);
  });

  // ---------------- negative scenarios ----------------

  test('GET with a missing id returns 404', { tag: ['@regression', '@api'] }, async () => {
    const res = await client.getBooking(999999999);
    expect(res.status()).toBe(404);
  });

  test('PUT without auth token returns 403', { tag: ['@regression', '@api'] }, async ({ request }) => {
    const { id } = await client.createBooking(buildBooking());
    createdIds.push(id);

    // raw request without the client (no Cookie header)
    const res = await request.put(`https://restful-booker.herokuapp.com/booking/${id}`, {
      data: buildBooking(),
    });
    expect(res.status()).toBe(403);
  });

  test('DELETE without auth token returns 403', { tag: ['@regression', '@api'] }, async ({ request }) => {
    const { id } = await client.createBooking(buildBooking());
    createdIds.push(id);

    const res = await request.delete(`https://restful-booker.herokuapp.com/booking/${id}`);
    expect(res.status()).toBe(403);
  });

  test('creating a booking with an invalid payload fails', { tag: ['@regression', '@api'] }, async () => {
    const res = await client.createBookingRaw({});
    // NOTE: restful-booker returns HTTP 500 for an invalid payload.
    // A 400/422 would be more idiomatic - documented in README as observed behaviour.
    expect(res.status()).toBe(500);

  });
});
