//IMPORTS
#include <WiFi.h>
#include <WebSocketsClient.h>
#include <Adafruit_NeoPixel.h>
#include "secrets.h"

//BOOTH SETTINGS
const int BOOTH = 1; // 1 to 4

//SERVER SETTINGS
const char *SERVER_IP = "10.42.0.116";
const int SERVER_PORT = 3001;

//PINS
const int DATA_PIN = 4;
const int BUTTON_PIN = 6;

//LED SETTINGS
const int LED_COUNT = 300;
const uint8_t BRIGHTNESS = 40; // 0-255
const int TAIL = 20;
const uint32_t PLAYER_COLORS[4] = {
    0xC82832, // booth 1: red
    0xF0AA28, // booth 2: gold
    0x9650DC, // booth 3: purple
    0x286EE6  // booth 4: blue
};

//GLOBALS
Adafruit_NeoPixel strip(LED_COUNT, DATA_PIN, NEO_GRB + NEO_KHZ800); // the led strip
WebSocketsClient ws; // the connection to the server
bool wasPressed = false; // button state last time
unsigned long lastChange = 0; // when the button last changed

//GROUP: LED STRIP

//STRIP
void setupStrip()
{
  strip.begin();
  strip.setBrightness(BRIGHTNESS);
  strip.clear();
  strip.show();
}

//CHASE
void stepChase()
{
  for (int i = 0; i < LED_COUNT + TAIL; i += 5)
  {
    strip.clear();

    for (int t = 0; t < TAIL; t++)
    {
      int pixel = i - t;
      if (pixel >= 0 && pixel < LED_COUNT)
        strip.setPixelColor(pixel, PLAYER_COLORS[BOOTH - 1]);
    }

    delay(0);
    strip.show();
  }

  strip.clear();
  strip.show();
}

//GROUP: WI-FI

//SCAN
void scanNetworks()
{
  int count = WiFi.scanNetworks(); // how many networks it sees
  Serial.printf("\n%d networks found:\n", count);

  for (int i = 0; i < count; i++)
  {
    Serial.printf("  %s  (channel %d, signal %d)\n", WiFi.SSID(i).c_str(), WiFi.channel(i), WiFi.RSSI(i));
  }
}

//CONNECT
void connectWifi()
{
  // reason 15/204: password, 201: not found
  WiFi.onEvent([](WiFiEvent_t event, WiFiEventInfo_t info)
  {
    if (event == ARDUINO_EVENT_WIFI_STA_DISCONNECTED)
    {
      Serial.printf("rejected, reason: %d\n", info.wifi_sta_disconnected.reason);
    }
  });

  WiFi.mode(WIFI_STA);
  WiFi.setSleep(false); // no button delay
  WiFi.disconnect(true);
  delay(100);

  WiFi.begin(WIFI_SSID, WIFI_PASS);

  while (WiFi.status() != WL_CONNECTED)
  {
    delay(500);
    Serial.println(WiFi.status()); // 1 = not found, 4 = failed, 6 = disconnected
  }

  Serial.printf("\nWi-Fi ok, my IP: %s\n", WiFi.localIP().toString().c_str());
}

//GROUP: SERVER

//EVENTS
void onWsEvent(WStype_t type, uint8_t *payload, size_t length) // the library calls this, we never do
{
  switch (type)
  {
  case WStype_CONNECTED: // just connected
  {
    String hello = "hello " + String(BOOTH);
    ws.sendTXT(hello); // tell the server which booth we are
    Serial.println("connected to server");
    break;
  }

  case WStype_DISCONNECTED: // lost the connection
    Serial.println("disconnected, retrying...");
    break;

  case WStype_TEXT: // the server sent a message
  {
    String message = String((char *)payload);
    Serial.printf("server says: %s\n", payload);

    if (message == "castSpell")
      stepChase(); // shoot the light

    break;
  }

  default:
    break;
  }
}

//CONNECT
void connectServer()
{
  ws.begin(SERVER_IP, SERVER_PORT, "/"); // remember the address, not connected yet
  ws.onEvent(onWsEvent); // which function to call when something happens
  ws.setReconnectInterval(2000); // wait 2 s between tries
  ws.enableHeartbeat(15000, 3000, 2); // ping every 15 s to check the connection
}

//GROUP: BUTTON

//PRESS
void checkButton()
{
  bool pressed = digitalRead(BUTTON_PIN) == LOW;

  // 50 ms debounce
  if (pressed != wasPressed && millis() - lastChange > 50)
  {
    lastChange = millis();
    wasPressed = pressed;

    if (pressed)
    {
      ws.sendTXT("pressed"); // tell the server
      Serial.println("button pressed");
    }
  }
}

//GROUP: MAIN

//SETUP
void setup() // runs once at power on
{
  Serial.begin(115200); // messages to the serial monitor
  setupStrip(); // turn the strip on, all dark
  scanNetworks(); // print the wi-fi networks it sees
  pinMode(BUTTON_PIN, INPUT_PULLUP); // set up the button pin
  connectWifi(); // wait until on wi-fi
  connectServer(); // only sets up the settings
}

//LOOP
void loop()
{
  ws.loop(); // connects, reads messages, sends pings
  checkButton(); // was the button pressed?
}
