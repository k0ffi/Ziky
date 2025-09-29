import * as jspb from 'google-protobuf'



export class YoutubeRequest extends jspb.Message {
  getUrl(): string;
  setUrl(value: string): YoutubeRequest;

  getId(): number;
  setId(value: number): YoutubeRequest;

  serializeBinary(): Uint8Array;
  toObject(includeInstance?: boolean): YoutubeRequest.AsObject;
  static toObject(includeInstance: boolean, msg: YoutubeRequest): YoutubeRequest.AsObject;
  static serializeBinaryToWriter(message: YoutubeRequest, writer: jspb.BinaryWriter): void;
  static deserializeBinary(bytes: Uint8Array): YoutubeRequest;
  static deserializeBinaryFromReader(message: YoutubeRequest, reader: jspb.BinaryReader): YoutubeRequest;
}

export namespace YoutubeRequest {
  export type AsObject = {
    url: string;
    id: number;
  };
}

export class Ack extends jspb.Message {
  getStatus(): string;
  setStatus(value: string): Ack;

  serializeBinary(): Uint8Array;
  toObject(includeInstance?: boolean): Ack.AsObject;
  static toObject(includeInstance: boolean, msg: Ack): Ack.AsObject;
  static serializeBinaryToWriter(message: Ack, writer: jspb.BinaryWriter): void;
  static deserializeBinary(bytes: Uint8Array): Ack;
  static deserializeBinaryFromReader(message: Ack, reader: jspb.BinaryReader): Ack;
}

export namespace Ack {
  export type AsObject = {
    status: string;
  };
}

