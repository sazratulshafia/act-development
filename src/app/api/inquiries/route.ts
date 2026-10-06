import { NextResponse } from 'next/server';
import { db, leads } from '@/db';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    console.log('[Act Development Lead Ingestion]:', body);

    const {
      name,
      fullName,
      phone,
      email,
      type,
      inquiryType,
      projectId,
      preferredTimeSlot,
      isNrb,
      countryOfResidence,
      landLocation,
      landSizeKatha,
      roadWidthFeet,
      message,
    } = body;

    const contactName = fullName || name;
    if (!contactName || (!phone && !email)) {
      return NextResponse.json(
        { error: 'Name and either a phone number or email are required.' },
        { status: 400 }
      );
    }

    // Map input type to valid database enum
    const rawType = (inquiryType || type || 'buyer_inquiry').toLowerCase();
    let normalizedType: 'buyer_inquiry' | 'landowner_proposal' | 'nrb_consultation' | 'schedule_visit' | 'brochure_download' = 'buyer_inquiry';
    
    if (rawType.includes('land')) {
      normalizedType = 'landowner_proposal';
    } else if (rawType.includes('nrb')) {
      normalizedType = 'nrb_consultation';
    } else if (rawType.includes('schedule') || rawType.includes('visit')) {
      normalizedType = 'schedule_visit';
    } else if (rawType.includes('brochure')) {
      normalizedType = 'brochure_download';
    }

    let savedLeadId: string | null = null;

    // Persist to PostgreSQL if database connection is live
    if (db) {
      try {
        const [inserted] = await db
          .insert(leads)
          .values({
            leadType: normalizedType,
            fullName: contactName,
            phone: phone || 'N/A',
            email: email || '',
            preferredTimeSlot: preferredTimeSlot || null,
            isNrb: Boolean(isNrb),
            countryOfResidence: countryOfResidence || 'Bangladesh',
            landLocation: landLocation || null,
            landSizeKatha: landSizeKatha ? String(landSizeKatha) : null,
            roadWidthFeet: roadWidthFeet ? parseInt(String(roadWidthFeet), 10) : null,
            message: message || null,
            status: 'new',
          })
          .returning({ id: leads.id });

        savedLeadId = inserted?.id || null;
      } catch (dbErr) {
        console.warn('[DB Ingestion Warning]: Database write failed, falling back to response:', dbErr);
      }
    }

    return NextResponse.json({
      success: true,
      message: 'Thank you for reaching out to Act Development. Our luxury concierge will contact you within 2 business hours.',
      data: {
        leadId: savedLeadId,
        referenceId: `ACT-${Date.now().toString(36).toUpperCase()}`,
        receivedAt: new Date().toISOString(),
        inquiryType: normalizedType,
      },
    });
  } catch (error) {
    console.error('Error processing inquiry:', error);
    return NextResponse.json(
      { error: 'Internal server error processing your request.' },
      { status: 500 }
    );
  }
}
