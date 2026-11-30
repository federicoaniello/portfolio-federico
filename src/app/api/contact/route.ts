import { NextResponse } from 'next/server';
import { Resend } from 'resend';
import React from 'react';
import EmailTemplate from '@/components/EmailTemplate';

export async function POST(request: Request) {
  try {
    // Read the secrets per request (not at import time) so `next build` works without them.
    const apiKey = process.env.RESEND_API_KEY;
    const emailTo = process.env.FORM_EMAIL_TO;
    if (!apiKey) {
      throw new Error('RESEND_API_KEY environment variable is not set.');
    }
    if (!emailTo) {
      throw new Error('FORM_EMAIL_TO environment variable is not set.');
    }
    const resend = new Resend(apiKey);

    const { name, email, message } = await request.json();

    if (!name || !email || !message) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const { data, error } = await resend.emails.send({
      from: 'Portfolio Contact <onboarding@resend.dev>', // Must be from a domain you own/verified with Resend
      to: emailTo,
      subject: 'New Message from your Portfolio',
      replyTo: email,
      react: EmailTemplate({ name, email, message }) as React.ReactElement,
    });

    if (error) {
      console.error('Resend API Error:', error);
      return NextResponse.json({ error: 'Failed to send email', details: error }, { status: 500 });
    }

    return NextResponse.json({ message: 'Email sent successfully', data });
  } catch (error) {
    console.error('Server Error:', error);
    const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';
    return NextResponse.json({ error: 'An internal server error occurred', details: errorMessage }, { status: 500 });
  }
}