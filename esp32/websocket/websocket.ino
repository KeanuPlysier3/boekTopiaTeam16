// esp32/booth/booth.ino
#include <WiFi.h>
#include <WebSocketsClient.h>
#include "secrets.h"

#include <Adafruit_NeoPixel.h>

// LED STRIP SETTINGS
const int DATA_PIN = 4;        // GPIO connected (via 330 ohm) to DIN
const int LED_COUNT = 300;     // LEDs on your test piece
const uint8_t BRIGHTNESS = 40; // 0-255, keep it low on the power module
const int TAIL = 20;            // how many LEDs light up together
const int BOOTH = 1; // which booth this ESP32 belongs to (1 to 4)

// one colour per booth (index = booth number - 1), from the wizard characters
const uint32_t PLAYER_COLORS[4] = {
    0xC82832, // booth 1: triangle, red
    0xF0AA28, // booth 2: circle, gold
    0x9650DC, // booth 3: square, purple
    0x286EE6  // booth 4: diamond, blue
};

Adafruit_NeoPixel strip(LED_COUNT, DATA_PIN, NEO_GRB + NEO_KHZ800);



void stepChase()
{
  for (int i = 0; i < LED_COUNT + TAIL; i+=5)
  {
    strip.clear();

    for (int t = 0; t < TAIL; t++)
    {
      int pixel = i - t; // the head is at i, the tail trails behind it
      if (pixel >= 0 && pixel < LED_COUNT)
        strip.setPixelColor(pixel, PLAYER_COLORS[BOOTH - 1]);
    }
    delay(0);
    strip.show();
  }
  strip.clear();
  strip.show();
}

// BUTTON AND WEBSOCKET SETTINGS
const char *SERVER_IP = "192.168.8.247";
const int SERVER_PORT = 3001;
const int BUTTON_PIN = 6;

WebSocketsClient ws;

// called by the library whenever something happens on the connection
void onWsEvent(WStype_t type, uint8_t *payload, size_t length)
{
  switch (type)
  {
  case WStype_CONNECTED:
  {
    String hello = "hello " + String(BOOTH);
    ws.sendTXT(hello); // tell the server which booth we are
    Serial.println("connected to server");
    break;
  }

  case WStype_DISCONNECTED:
    Serial.println("disconnected, retrying...");
    break;

  case WStype_TEXT:
  {
    String message = String((char *)payload);
    Serial.printf("server says: %s\n", payload);

    if (message == "castSpell")
      stepChase(); // light the strip in this booth's colour

    break;
  }
  default:
    break;
  }
}

void setup()
{
  Serial.begin(115200);

  // LED STRIP SETUP
  strip.begin();
  strip.setBrightness(BRIGHTNESS);
  strip.clear();
  strip.show();

  // WEB SOCKET SETUP
  int count = WiFi.scanNetworks();
  Serial.printf("\n%d networks found:\n", count);
  for (int i = 0; i < count; i++)
  {
    Serial.printf("  %s  (channel %d, signal %d)\n", WiFi.SSID(i).c_str(), WiFi.channel(i), WiFi.RSSI(i));
  }
  pinMode(BUTTON_PIN, INPUT_PULLUP); // pin reads HIGH, and LOW while the button is pressed

  // DEBUG: prints why the router refused us (15/204 = wrong password or WPA3, 201 = network not found)
  WiFi.onEvent([](WiFiEvent_t event, WiFiEventInfo_t info)
               {
    if (event == ARDUINO_EVENT_WIFI_STA_DISCONNECTED) {
      Serial.printf("rejected, reason: %d\n", info.wifi_sta_disconnected.reason);
    } });

  WiFi.mode(WIFI_STA);   // act as a normal Wi-Fi client
  WiFi.setSleep(false);  // radio always on: no wake-up delay on a button press (the booth is on mains power anyway)
  WiFi.disconnect(true); // forget any old connection attempt
  delay(100);

  WiFi.begin(WIFI_SSID, WIFI_PASS);
  while (WiFi.status() != WL_CONNECTED)
  {
    delay(500);
    Serial.println(WiFi.status()); // 1 = not found, 4 = failed, 6 = disconnected
  }
  Serial.printf("\nWi-Fi ok, my IP: %s\n", WiFi.localIP().toString().c_str());

  ws.begin(SERVER_IP, SERVER_PORT, "/"); // CONNECT TO SERVER
  ws.onEvent(onWsEvent);                 // SERVER EVENT HANLDER
  ws.setReconnectInterval(2000);         // retry every 2 s when the server is gone
  ws.enableHeartbeat(15000, 3000, 2);    // notices a dead connection quickly
}

bool wasPressed = false;
unsigned long lastChange = 0;

void loop()
{
  ws.loop(); // keeps server connection alive and responsive.

  bool pressed = digitalRead(BUTTON_PIN) == LOW;
  // ignore state changes within 50 ms
  if (pressed != wasPressed && millis() - lastChange > 50)
  {
    lastChange = millis();
    wasPressed = pressed;
    if (pressed)
    {
      ws.sendTXT("pressed");
      Serial.println("button pressed");
    }
  }
}
