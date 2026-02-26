import { NextResponse, NextRequest } from 'next/server';

const GO_API_URL = process.env.GO_API_URL || 'http://localhost:8080';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Obtener token primero
    const tokenResponse = await fetch(`${GO_API_URL}/api/v1/auth/token`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    const tokenData = await tokenResponse.json();
    const token = tokenData.token || tokenData.data?.token;

    if (!token) {
      return NextResponse.json(
        { success: false, error: 'Failed to get authentication token' },
        { status: 401 }
      );
    }

    // Hacer llamada QR con el token
    const response = await fetch(`${GO_API_URL}/api/v1/matrices/qr`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify(body),
    });

    const data = await response.json();
    return NextResponse.json(data);
  } catch (error) {
    console.error('Error calculating QR:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to calculate QR decomposition' },
      { status: 500 }
    );
  }
}
