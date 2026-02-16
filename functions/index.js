const { onObjectFinalized } = require("firebase-functions/v2/storage");
const { initializeApp } = require("firebase-admin/app");
const { getFirestore } = require("firebase-admin/firestore");
const { VertexAI } = require("@google-cloud/vertexai");

initializeApp();
const db = getFirestore();

// Initialize Vertex AI
const vertexAI = new VertexAI({ project: process.env.GCLOUD_PROJECT, location: "us-central1" });
const model = vertexAI.getGenerativeModel({ model: "gemini-1.5-flash-001" });

exports.processLabelImage = onObjectFinalized({ cpu: 2 }, async (event) => {
    const fileBucket = event.data.bucket;
    const filePath = event.data.name;
    const contentType = event.data.contentType;

    // Filter: Only process images in labels/{userId}/
    if (!filePath.startsWith("labels/") || !contentType.startsWith("image/")) {
        console.log("Skipping non-label image or non-image file:", filePath);
        return;
    }

    const parts = filePath.split("/");
    if (parts.length < 3) {
        console.log("Skipping file locally in labels/ root", filePath);
        return;
    }
    const userId = parts[1];
    const fileName = parts[2]; // or parts.slice(2).join("/") if nested

    console.log(`Processing label for user ${userId}: ${filePath}`);

    const gcsUri = `gs://${fileBucket}/${filePath}`;

    const prompt = `Extract alcohol technical data from this image. Return strictly valid JSON with the following schema:
  {
    "brand_name": "string",
    "abv_percent": number,
    "volume_value": number,
    "ingredients_list": ["string"]
  }
  If a field is missing, use null.
  `;

    const request = {
        contents: [{
            role: "user",
            parts: [
                { text: prompt },
                { fileData: { fileUri: gcsUri, mimeType: contentType } }
            ]
        }]
    };

    try {
        const result = await model.generateContent(request);
        const response = await result.response;
        const text = response.candidates[0].content.parts[0].text;

        // Clean up JSON if necessary (Gemini sometimes adds markdown code blocks)
        const jsonString = text.replace(/```json/g, "").replace(/```/g, "").trim();
        const data = JSON.parse(jsonString);

        // Add metadata
        const productData = {
            ...data,
            producer_id: userId,
            image_path: filePath,
            image_url: `https://storage.googleapis.com/${fileBucket}/${filePath}`, // simplified URL, might need signed URL or public token
            status: "needs_review",
            created_at: new Date().toISOString()
        };

        // Save to Firestore
        await db.collection("products").add(productData);
        console.log("Successfully processed and saved product data:", productData);

    } catch (error) {
        console.error("Error processing image with Vertex AI:", error);
        // Optionally save an error record
        await db.collection("products").add({
            producer_id: userId,
            image_path: filePath,
            status: "error",
            error_message: error.message,
            created_at: new Date().toISOString()
        });
    }
});
