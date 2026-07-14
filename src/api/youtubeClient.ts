import { GATEWAY_URL } from "./config";

export async function sendLink(url: string, id: number) {
    const response = await fetch(`${GATEWAY_URL}/sendLink`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url, id }),
    });

    return response.json(); // { success: true, musicId: "xxxxx" }
}
