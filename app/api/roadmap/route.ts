import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

const GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
const MAX_FIELD = 300;

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { status, major, interests, target } = await req.json();

    if (!status || !major || !interests || !target) {
      return NextResponse.json({ error: 'Semua field harus diisi' }, { status: 400 });
    }
    if ([major, interests, target].some((v) => typeof v !== 'string' || v.length > MAX_FIELD)) {
      return NextResponse.json({ error: `Setiap isian maksimal ${MAX_FIELD} karakter` }, { status: 400 });
    }

    const promptContext = 
      `Kamu adalah seorang AI Career Coach expert. 
      Tolong buatkan Career Roadmap yang mendetail dengan format Markdown untuk profil berikut:
      - Status: ${status === 'student' ? 'Mahasiswa' : 'Pencari Kerja / Profesional'}
      - Jurusan/Bidang Saat Ini: ${major}
      - Ketertarikan (Interests): ${interests}
      - Target Karir: ${target}
      
      Jika profil ini Mahasiswa, tolong sertakan roadmap setiap semester (apa yang harus mereka ambil, organisasi/hima, magang, part-time, bootcamp, pengembangan soft-skill).
      Jika pencari kerja/profesional, berikan langkah terperinci: skill teknis yang harus dipelajari, portofolio yang harus dibangun, dan strategi melamar kerja.
      Gunakan bahasa Indonesia yang profesional namun santai. Output HARUS dalam format Markdown agar mudah dibaca.`;

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: 'API Key Gemini belum dikonfigurasi' }, { status: 500 });
    }

    // Call the Gemini REST API (key sent in a header, not the URL)
    const geminiRes = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey,
      },
      body: JSON.stringify({
        contents: [
          {
            parts: [{ text: promptContext }]
          }
        ]
      })
    });

    if (!geminiRes.ok) {
      const errPayload = await geminiRes.text();
      console.error("Gemini API Error:", errPayload);
      let isQuota = geminiRes.status === 429;
      try {
        isQuota ||= JSON.parse(errPayload)?.error?.status === 'RESOURCE_EXHAUSTED';
      } catch {
        // non-JSON error body
      }
      return NextResponse.json({ 
        error: isQuota 
          ? 'Kuota AI hari ini sudah habis. Silakan coba lagi besok atau hubungi admin.' 
          : 'Gagal mendapatkan data dari AI coach.' 
      }, { status: 500 });
    }

    const data = await geminiRes.json();
    const roadmapText = data.candidates?.[0]?.content?.parts?.[0]?.text || "Maaf, AI tidak mengembalikan output apa pun.";

    let roadmapId = "";

    // Save to Database
    try {
      const savedRoadmap = await prisma.roadmap.create({
        data: {
          userId: session.user.id,
          title: `Roadmap: ${target} (${major})`,
          content: roadmapText,
        }
      });
      roadmapId = savedRoadmap.id;
    } catch (dbErr) {
      console.error("Failed to save roadmap to db", dbErr);
      // We don't fail the request if it wasn't saved, just log the error
    }

    return NextResponse.json({ roadmap: roadmapText, id: roadmapId });

  } catch (error: any) {
    console.error("Error in AI Roadmap:", error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
