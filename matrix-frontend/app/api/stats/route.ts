import { NextResponse, NextRequest } from 'next/server';

const NODE_API_URL = process.env.NODE_API_URL || 'http://localhost:3001';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Obtener token primero
    const tokenResponse = await fetch(`${NODE_API_URL}/api/v1/auth/token`, {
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

    // Hacer llamada de estadísticas con el token
    const response = await fetch(`${NODE_API_URL}/api/v1/matrices/statistics`, {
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
    console.error('Error calculating statistics:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to calculate statistics' },
      { status: 500 }
    );
  }
}
