#!/usr/bin/env node

//@ts-check
import BotCli from "dcbot-cli";
import fetch from "node-fetch";
import { useAgent } from "request-filtering-agent";

const bot = new BotCli("webxdc-requests");
const BODY_MAX_SIZE = 1024 * 1024 * 15;

const HELP = `This bot allows you to make http(s) requests (over email) from webxdcs using webxdc status updates.
Just add a webxdc to a chat with this bot and use the API to make requests.

For information about using the API or the bot source code see:
https://github.com/DavidSM100/webxdc-requests-bot`;

async function main() {
 await setBotConfigs();
 bot.start();
}

bot.on("WebxdcStatusUpdate", async (accountId, event) => {
  try {
    const serial = event.statusUpdateSerial - 1;
    const update = JSON.parse(
      await bot.rpc.getWebxdcStatusUpdates(accountId, event.msgId, serial)
    )[0];
    if (!update.payload.request) return;

    const responseUpdate = {
      payload: {
        response: await getResponse(update.payload.request),
      },
    };
    await bot.rpc.sendWebxdcStatusUpdate(
      accountId,
      event.msgId,
      JSON.stringify(responseUpdate),
      null
    );
  } catch (err) {
    console.trace(err);
  }
});

main();

/**
 *
 * @param {import("./webxdc-requests").RequestData} request
 * @returns {Promise<(import("./webxdc-requests").ResponseData)>}
 */
async function getResponse(request) {
  try {
    if (!request.url) {
      throw new Error("Missing `url` property");
    }
    let requestBody;
    if (request.body) {
      if (request.requestBodyEncoding === "utf-8") {
        requestBody = request.body;
      } else {
        requestBody = Buffer.from(request.body, "base64");
      }
    }

    const response = await fetch(request.url, {
      method: request.method,
      headers: request.headers,
      body: requestBody,
      //@ts-ignore
      agent: useAgent(request.url),
    });

    let responseHeaders;
    if (request.sendHeaders !== false) {
      responseHeaders = Array.from(response.headers.entries());
    }

    let responseBody;
    if (request.sendBody !== false && response.body) {
      const chunks = [];
      let size = 0;

      for await (const chunk of response.body) {
        size += chunk.length;
        if (size > BODY_MAX_SIZE) {
          throw new Error("Response body too big");
        }

        chunks.push(chunk);
      }

      //@ts-ignore
      const body = Buffer.concat(chunks);
      if (request.responseBodyEncoding === "utf-8") {
        responseBody = body.toString("utf-8");
      } else {
        responseBody = body.toString("base64");
      }
    }

    return {
      id: request.id,
      status: response.status,
      url: response.url,
      headers: responseHeaders,
      body: responseBody,
    };
  } catch (err) {
    return {
      id: request.id,
      error: String(err),
    };
  }
}


async function setBotConfigs() {
  const accountsIds = await bot.rpc.getAllAccountIds();
  for (const accountId of accountsIds) {
    if (!(await bot.rpc.getConfig(accountId, "displayname"))) {
      await bot.rpc.setConfig(accountId, "displayname", "Webxdc Requests Bot");
    }
    if (!(await bot.rpc.getConfig(accountId, "selfstatus"))) {
      await bot.rpc.setConfig(accountId, "selfstatus", HELP);
    }
  }
}