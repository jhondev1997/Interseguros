import { NextResponse, NextRequest } from 'next/server';

const GO_API_URL = process.env.GO_API_URL || 'http://localhost:8080';

export async function GET(request: NextRequest) {
  try {
    const response = await fetch(`${GO_API_URL}/api/v1/auth/token`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    const data = await response.json();
    return NextResponse.json(data);
  } catch (error) {
    console.error('Error getting Go token:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to get authentication token' },
      { status: 500 }
    );
  }
}
