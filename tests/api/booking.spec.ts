import { test, expect } from '@playwright/test';
import { BookerClient, buildBooking, type BookingPayload } from '../../api/BookerClient';

test.describe('restful-booker booking api', () => {
  let client: BookerClient;
  const createdIds: number[] = [];

  test.beforeEach(async ({ request }) => {
    client = new BookerClient(request);
    await client.createToken();
  });

  test.afterEach(async () => {
    for (const id of createdIds.splice(0)) {
      const response = await client.deleteBooking(id);
      expect(response.status()).toBe(201);
    }
  });

  test('creates a booking and can retrieve it', { tag: ['@smoke', '@api'] }, async () => {
    const payload = buildBooking();
    const { response, id, booking } = await client.createBooking(payload);
    createdIds.push(id);

    expect(response.status()).toBe(200);
    expect(id).toBeGreaterThan(0);
    expect(booking).toEqual(payload);

    const getResponse = await client.getBooking(id);
    expect(getResponse.status()).toBe(200);
    expect(await getResponse.json()).toEqual(payload);
  });

  test('fully updates a booking with PUT', { tag: ['@regression', '@api'] }, async () => {
    const { id } = await client.createBooking(buildBooking());
    createdIds.push(id);

    const updated = buildBooking({ firstname: 'Updated', totalprice: 999 });
    const putResponse = await client.updateBooking(id, updated);
    expect(putResponse.status()).toBe(200);

    const body = (await (await client.getBooking(id)).json()) as BookingPayload;
    expect(body.firstname).toBe('Updated');
    expect(body.totalprice).toBe(999);
  });

  test('partially updates a booking with PATCH', { tag: ['@regression', '@api'] }, async () => {
    const payload = buildBooking();
    const { id } = await client.createBooking(payload);
    createdIds.push(id);

    const patchResponse = await client.partialUpdateBooking(id, { firstname: 'PatchName' });
    expect(patchResponse.status()).toBe(200);

    const body = (await (await client.getBooking(id)).json()) as BookingPayload;
    expect(body.firstname).toBe('PatchName');
    expect(body.lastname).toBe(payload.lastname);
    expect(body.totalprice).toBe(payload.totalprice);
  });

  test('deletes a booking and it no longer exists', { tag: ['@smoke', '@api'] }, async () => {
    const { id } = await client.createBooking(buildBooking());

    const deleteResponse = await client.deleteBooking(id);
    expect(deleteResponse.status()).toBe(201);

    const getResponse = await client.getBooking(id);
    expect(getResponse.status()).toBe(404);
  });

  test('GET with a missing id returns 404', { tag: ['@regression', '@api'] }, async () => {
    const response = await client.getBooking(999999999);
    expect(response.status()).toBe(404);
  });

  test('PUT without a token returns 403', { tag: ['@regression', '@api'] }, async () => {
    const { id } = await client.createBooking(buildBooking());
    createdIds.push(id);

    const response = await client.updateBookingWithoutAuth(id, buildBooking());
    expect(response.status()).toBe(403);
  });

  test('DELETE without a token returns 403', { tag: ['@regression', '@api'] }, async () => {
    const { id } = await client.createBooking(buildBooking());
    createdIds.push(id);

    const response = await client.deleteBookingWithoutAuth(id);
    expect(response.status()).toBe(403);
  });

  test('creating a booking with an empty payload returns 500', { tag: ['@regression', '@api'] }, async () => {
    const response = await client.createBookingRaw({});
    expect(response.status()).toBe(500);
  });
});
