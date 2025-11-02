import { YoutubeServiceClient } from "../proto/YoutubeServiceClientPb";
import { YoutubeRequest } from "../proto/youtube_pb_wrapper";

const client = new YoutubeServiceClient("http://localhost:8080");

export async function sendLink(url: string, id: number): Promise<string> {
    return new Promise((resolve, reject) => {
        const req = new YoutubeRequest();
        req.setUrl(url);
        req.setId(id% 2147483647);

        client.sendLink(req, {}, (err, resp: any) => {
            if (err) {
                reject(err.message);
            } else {
                resolve(resp.getStatus());
            }
        });
    });
}


