// esp32/booth/booth.ino
#include <WiFi.h>
#include <WebSocketsClient.h>
#include "secrets.h" 

// SETTINGS PER BOOTH
const int BOOTH = 2;                 // this ESP32 belongs to booth 1
const char* SERVER_IP = "172.20.10.3"; 
const int SERVER_PORT = 3001;           
const int BUTTON_PIN = 4;               

WebSocketsClient ws;

// called by the library whenever something happens on the connection
void onWsEvent(WStype_t type, uint8_t* payload, size_t length) {
  switch (type) {
    case WStype_CONNECTED: {
      String hello = "hello " + String(BOOTH);
      ws.sendTXT(hello); // tell the server which booth we are
      Serial.println("connected to server");
      break;
    }
    case WStype_DISCONNECTED:
      Serial.println("disconnected, retrying...");
      break;
    case WStype_TEXT:
      Serial.printf("server says: %s\n", payload); // later: "fire" lights the LED strip
      break;
    default:
      break;
  }
}

void setup() {
  Serial.begin(115200);

  // DEBUG: list every Wi-Fi network this ESP32 can see (only 2.4 GHz shows up)
  int count = WiFi.scanNetworks();
  Serial.printf("\n%d networks found:\n", count);
  for (int i = 0; i < count; i++) {
    Serial.printf("  %s  (channel %d, signal %d)\n", WiFi.SSID(i).c_str(), WiFi.channel(i), WiFi.RSSI(i));
  }
  pinMode(BUTTON_PIN, INPUT_PULLUP); // pin reads HIGH, and LOW while the button is pressed

  // DEBUG: prints why the router refused us (15/204 = wrong password or WPA3, 201 = network not found)
  WiFi.onEvent([](WiFiEvent_t event, WiFiEventInfo_t info) {
    if (event == ARDUINO_EVENT_WIFI_STA_DISCONNECTED) {
      Serial.printf("rejected, reason: %d\n", info.wifi_sta_disconnected.reason);
    }
  });

  WiFi.mode(WIFI_STA);   // act as a normal Wi-Fi client
  WiFi.setSleep(false);  // radio always on: no wake-up delay on a button press (the booth is on mains power anyway)
  WiFi.disconnect(true); // forget any old connection attempt
  delay(100);

  WiFi.begin(WIFI_SSID, WIFI_PASS);
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.println(WiFi.status()); // 1 = not found, 4 = failed, 6 = disconnected
  }
  Serial.printf("\nWi-Fi ok, my IP: %s\n", WiFi.localIP().toString().c_str());

  ws.begin(SERVER_IP, SERVER_PORT, "/");//CONNECT TO SERVER 
  ws.onEvent(onWsEvent);//SERVER EVENT HANLDER
  ws.setReconnectInterval(2000);      // retry every 2 s when the server is gone
  ws.enableHeartbeat(15000, 3000, 2); // notices a dead connection quickly
}

bool wasPressed = false;
unsigned long lastChange = 0;

void loop() {
  ws.loop(); //keeps server connection alive and responsive.

  bool pressed = digitalRead(BUTTON_PIN) == LOW;
  // ignore state changes within 50 ms
  if (pressed != wasPressed && millis() - lastChange > 50) {
    lastChange = millis();
    wasPressed = pressed;
    if (pressed) {
      ws.sendTXT("pressed");
      Serial.println("button pressed");
    }
  }
}
