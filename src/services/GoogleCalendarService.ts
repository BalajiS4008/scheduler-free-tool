/**
 * Google Calendar Integration Service
 * Uses OAuth2 PKCE flow for browser-only authentication
 * and Google Calendar API v3 for CRUD operations.
 */

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || '';
const SCOPES = 'https://www.googleapis.com/auth/calendar.readonly';
const REDIRECT_URI = window.location.origin + '/editor';

interface GoogleToken {
  access_token: string;
  expires_in: number;
  token_type: string;
  scope: string;
  expires_at: number;
}

export interface GoogleCalendarEvent {
  id: string;
  summary: string;
  start: { dateTime?: string; date?: string };
  end: { dateTime?: string; date?: string };
  status: string;
  htmlLink?: string;
}

function generateCodeVerifier(): string {
  const array = new Uint8Array(32);
  crypto.getRandomValues(array);
  return btoa(String.fromCharCode(...array))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}

async function generateCodeChallenge(verifier: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(verifier);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return btoa(String.fromCharCode(...new Uint8Array(digest)))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}

class GoogleCalendarService {
  private token: GoogleToken | null = null;

  constructor() {
    this.loadToken();
  }

  private loadToken() {
    const stored = localStorage.getItem('google-calendar-token');
    if (stored) {
      this.token = JSON.parse(stored);
      if (this.token && Date.now() > this.token.expires_at) {
        this.token = null;
        localStorage.removeItem('google-calendar-token');
      }
    }
  }

  private saveToken(token: GoogleToken) {
    token.expires_at = Date.now() + token.expires_in * 1000;
    this.token = token;
    localStorage.setItem('google-calendar-token', JSON.stringify(token));
  }

  get isConnected(): boolean {
    this.loadToken();
    return this.token !== null;
  }

  get clientId(): string {
    return GOOGLE_CLIENT_ID;
  }

  async initiateAuth(): Promise<void> {
    if (!GOOGLE_CLIENT_ID) {
      throw new Error('Google Client ID not configured. Set VITE_GOOGLE_CLIENT_ID in .env');
    }

    const codeVerifier = generateCodeVerifier();
    const codeChallenge = await generateCodeChallenge(codeVerifier);
    sessionStorage.setItem('google-pkce-verifier', codeVerifier);

    const params = new URLSearchParams({
      client_id: GOOGLE_CLIENT_ID,
      redirect_uri: REDIRECT_URI,
      response_type: 'code',
      scope: SCOPES,
      code_challenge: codeChallenge,
      code_challenge_method: 'S256',
      access_type: 'online',
      prompt: 'consent',
    });

    window.location.href = `https://accounts.google.com/o/oauth2/v2/auth?${params}`;
  }

  async handleCallback(code: string): Promise<boolean> {
    const codeVerifier = sessionStorage.getItem('google-pkce-verifier');
    if (!codeVerifier) return false;

    try {
      const response = await fetch('https://oauth2.googleapis.com/token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
          client_id: GOOGLE_CLIENT_ID,
          code,
          code_verifier: codeVerifier,
          grant_type: 'authorization_code',
          redirect_uri: REDIRECT_URI,
        }),
      });

      if (!response.ok) return false;

      const token = await response.json();
      this.saveToken(token);
      sessionStorage.removeItem('google-pkce-verifier');
      return true;
    } catch {
      return false;
    }
  }

  async listCalendars(): Promise<{ id: string; summary: string; primary?: boolean }[]> {
    if (!this.token) return [];

    try {
      const response = await fetch(
        'https://www.googleapis.com/calendar/v3/users/me/calendarList',
        { headers: { Authorization: `Bearer ${this.token.access_token}` } }
      );

      if (!response.ok) return [];
      const data = await response.json();
      return (data.items || []).map((cal: { id: string; summary: string; primary?: boolean }) => ({
        id: cal.id,
        summary: cal.summary,
        primary: cal.primary,
      }));
    } catch {
      return [];
    }
  }

  async fetchEvents(
    calendarId: string,
    timeMin: Date,
    timeMax: Date
  ): Promise<GoogleCalendarEvent[]> {
    if (!this.token) return [];

    try {
      const params = new URLSearchParams({
        timeMin: timeMin.toISOString(),
        timeMax: timeMax.toISOString(),
        singleEvents: 'true',
        orderBy: 'startTime',
        maxResults: '250',
      });

      const response = await fetch(
        `https://www.googleapis.com/calendar/v3/calendars/${encodeURIComponent(calendarId)}/events?${params}`,
        { headers: { Authorization: `Bearer ${this.token.access_token}` } }
      );

      if (!response.ok) return [];
      const data = await response.json();
      return data.items || [];
    } catch {
      return [];
    }
  }

  disconnect() {
    this.token = null;
    localStorage.removeItem('google-calendar-token');
  }

  toShiftData(event: GoogleCalendarEvent) {
    const startTime = event.start.dateTime
      ? new Date(event.start.dateTime)
      : new Date(event.start.date + 'T00:00:00');
    const endTime = event.end.dateTime
      ? new Date(event.end.dateTime)
      : new Date(event.end.date + 'T23:59:59');

    return {
      Id: `google-${event.id}`,
      Subject: event.summary || '(No title)',
      StartTime: startTime,
      EndTime: endTime,
      IsAllDay: !event.start.dateTime,
      EmployeeId: '',
      RoleId: '',
      LocationId: '',
      BreakMinutes: 0,
      CostEstimate: 0,
      IsGoogleEvent: true,
      GoogleEventId: event.id,
      IsReadonly: true,
    };
  }
}

export const googleCalendarService = new GoogleCalendarService();
