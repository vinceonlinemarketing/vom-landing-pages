import { Client } from "@notionhq/client";

const notion = new Client({ auth: process.env.NOTION_API_KEY });
const DATABASE_ID = process.env.NOTION_LEAD_DB_ID!;

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, email, phone, message, sourcePage, utmSource, utmMedium, utmCampaign } = body;

    if (!name || !email) {
      return Response.json({ error: "Name and email are required" }, { status: 400 });
    }

    await notion.pages.create({
      parent: { database_id: DATABASE_ID },
      properties: {
        Name: { title: [{ text: { content: name } }] },
        Email: { email },
        ...(phone && { Phone: { phone_number: phone } }),
        ...(message && { Message: { rich_text: [{ text: { content: message } }] } }),
        ...(sourcePage && { "Source Page": { rich_text: [{ text: { content: sourcePage } }] } }),
        ...(utmSource && { "UTM Source": { rich_text: [{ text: { content: utmSource } }] } }),
        ...(utmMedium && { "UTM Medium": { rich_text: [{ text: { content: utmMedium } }] } }),
        ...(utmCampaign && { "UTM Campaign": { rich_text: [{ text: { content: utmCampaign } }] } }),
        Status: { select: { name: "New" } },
      },
    });

    return Response.json({ success: true });
  } catch (error) {
    console.error("Lead capture error:", error);
    return Response.json({ error: "Failed to save lead" }, { status: 500 });
  }
}
