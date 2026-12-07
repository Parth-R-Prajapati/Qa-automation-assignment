import type { APIRequestContext, APIResponse } from '@playwright/test';

const BASE_URL = 'https://restful-booker.herokuapp.com';

export interface BookingDates {
  checkin: string;
  checkout: string;
}

export interface BookingPayload {
  firstname: string;
  lastname: string;
  totalprice: number;
  depositpaid: boolean;
  bookingdates: BookingDates;
  additionalneeds?: string;
}

/** Factory that builds a unique booking payload for each test (test isolation). */
export function buildBooking(overrides: Partial<BookingPayload> = {}): BookingPayload {
  const unique = `Auto${Date.now() % 1_000_000}`;
  return {
    firstname: unique,
    lastname: 'Framework',
    totalprice: 150,
    depositpaid: true,
    bookingdates: { checkin: '2027-01-01', checkout: '2027-01-05' },
    additionalneeds: 'Breakfast',
    ...overrides,
  };
}

/**
 * Small reusable client for the Restful-Booker API.
 * Hides URL building, auth token handling and payload plumbing from tests.
 */
export class BookerClient {
  private token: string | null = null;

  constructor(private readonly request: APIRequestContext) { }

  async createToken(): Promise<void> {
    const response = await this.request.post(`${BASE_URL}/auth`, {
      data: { username: 'admin', password: 'password123' },
    });
    if (response.status() !== 200) {
      throw new Error(`Token creation failed with status ${response.status()}`);
    }
    const body = (await response.json()) as { token: string };
    this.token = body.token;
  }

  private authHeaders(): Record<string, string> {
    return this.token ? { Cookie: `token=${this.token}` } : {};
  }

  async createBookingRaw(payload: unknown): Promise<APIResponse> {
    return this.request.post(`${BASE_URL}/booking`, { data: payload });
  }

  async createBooking(payload: BookingPayload): Promise<{ response: APIResponse; id: number; booking: BookingPayload }> {
    const response = await this.request.post(`${BASE_URL}/booking`, { data: payload });
    const body = await response.json();
    return { response, id: body.bookingid, booking: body.booking };
  }

  async getBooking(id: number): Promise<APIResponse> {
    return this.request.get(`${BASE_URL}/booking/${id}`);
  }

  async updateBooking(id: number, payload: BookingPayload): Promise<APIResponse> {
    return this.request.put(`${BASE_URL}/booking/${id}`, {
      data: payload,
      headers: this.authHeaders(),
    });
  }

  async partialUpdateBooking(id: number, patch: Partial<BookingPayload>): Promise<APIResponse> {
    return this.request.patch(`${BASE_URL}/booking/${id}`, {
      data: patch,
      headers: this.authHeaders(),
    });
  }

  async deleteBooking(id: number): Promise<APIResponse> {
    return this.request.delete(`${BASE_URL}/booking/${id}`, { headers: this.authHeaders() });
  }
}
