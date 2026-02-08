import { NextRequest, NextResponse } from 'next/server'
import { promises as fs } from 'fs'
import path from 'path'

export async function GET(
  request: NextRequest,
  { params }: { params: { slug: string } }
) {
  try {
    const { slug } = params

    // Map slug to filename
    const fileMap: Record<string, string> = {
      'water-technology': 'water-technology.txt',
      'testimonials-how-to': 'Testimonials & How-To.txt',
    }

    const fileName = fileMap[slug]
    if (!fileName) {
      return NextResponse.json({ error: 'Blog not found' }, { status: 404 })
    }

    const filePath = path.join(process.cwd(), 'content', 'blogs', fileName)
    const content = await fs.readFile(filePath, 'utf-8')

    return new NextResponse(content, {
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
      },
    })
  } catch (error) {
    console.error('Error reading blog file:', error)
    return NextResponse.json({ error: 'Failed to load blog' }, { status: 500 })
  }
}
