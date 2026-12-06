# Embed a Standard Google Maps Directions View into an Iframe

This capability sub-workflow shows how to embed an interactive map displaying
the route, distance, and travel time between two or more points onto a web page
using the Maps Embed API `directions` mode.

## Prerequisites

-   **Google Maps Platform API Key**: You must have an active API key with the
    **Maps Embed API** enabled in the Google Cloud Console.
-   **API Key Restrictions**: It is strongly recommended to restrict your API
    key to your website's HTTP referrers to prevent unauthorized usage.

## Implementation Workflow

### 1. Construct the Maps Embed API URL

Build the request URL using the `directions` map mode endpoint:

```text
https://www.google.com/maps/embed/v1/directions?key=YOUR_API_KEY&origin=ORIGIN_LOCATION&destination=DESTINATION_LOCATION&PARAMETERS
```

#### Required Parameters

| Parameter     | Description      | Accepted Values                           |
| :------------ | :--------------- | :---------------------------------------- |
| `key`         | Your Google Maps | String (`YOUR_API_KEY`)                   |
:               : Platform API     :                                           :
:               : key.             :                                           :
| `origin`      | Defines the      | URL-escaped place name, address, plus     |
:               : starting point   : code, latitude/longitude coordinates      :
:               : from which to    : (`37.4218,-122.0840`), or Place ID        :
:               : display          : prefixed with `place_id\:` (e.g.,         :
:               : directions.      : `place_id\:ChIJs--MqP1YwokRBwAhjXWIHn8`). :
:               :                  : Spaces can be escaped using `+` or `%20`. :
| `destination` | Defines the      | Same accepted formats as `origin`.        |
:               : endpoint of the  :                                           :
:               : directions.      :                                           :

#### Optional Parameters

| Parameter   | Description                  | Accepted Values                 |
| :---------- | :--------------------------- | :------------------------------ |
| `waypoints` | Specifies one or more        | Place name, address, or         |
:             : intermediary places to route : `place_id\:ID`. Separate        :
:             : directions between the       : multiple waypoints using the    :
:             : origin and destination.      : pipe character `|` (e.g.,       :
:             :                              : `Berlin,Germany|Paris,France`). :
:             :                              : Supports up to 20 waypoints.    :
| `mode`      | Defines the method of        | `driving`, `walking`,           |
:             : travel. If omitted, the API  : `bicycling`, `transit`, or      :
:             : shows the most relevant      : `flying`.                       :
:             : mode(s).                     :                                 :
| `avoid`     | Biases the route to avoid    | `tolls`, `ferries`, and/or      |
:             : specified features (does not : `highways`. Separate multiple   :
:             : strictly preclude routes if  : values with the pipe character  :
:             : no reasonable alternative    : `|` (e.g.,                      :
:             : exists).                     : `avoid=tolls|highways`).        :
| `units`     | Specifies distance           | `metric` or `imperial`.         |
:             : measurement units. Defaults  :                                 :
:             : to the unit system of the    :                                 :
:             : `origin` country.            :                                 :
| `center`    | Defines the center of the    | Comma-separated latitude and    |
:             : map view.                    : longitude (e.g.,                :
:             :                              : `37.4218,-122.0840`).           :
| `zoom`      | Sets the initial zoom level  | Integer from `0` (whole world)  |
:             : of the map.                  : to `21` (individual buildings). :
| `maptype`   | Defines the type of map      | `roadmap` (default) or          |
:             : tiles to load.               : `satellite`.                    :
| `language`  | Defines the language for UI  | Two-character language code     |
:             : elements and map tile        : (e.g., `en`, `fr`, `es`).       :
:             : labels.                      :                                 :
| `region`    | Defines appropriate borders  | Two-character ccTLD region code |
:             : and labels based on          : (e.g., `US`, `GB`, `NO`).       :
:             : geo-political sensitivities. :                                 :

### 2. Configure the HTML `<iframe>` Element

Place the constructed URL into the `src` attribute of an `<iframe>` element.
Keep the following best practices in mind:

-   **Dimensions**: Set `width` and `height` to at least `200px` in both
    dimensions (maps smaller than 200x200 pixels are not supported). Larger maps
    provide a better user experience.
-   **Referrer Policy**: Include
    `referrerpolicy="strict-origin-when-cross-origin"` so the browser sends your
    domain in the `Referer` header to Google, ensuring HTTP referrer API key
    restrictions work properly even if your site uses a restrictive global
    referrer policy.
-   **Styling & Fullscreen**: Use `style="border:0"` and `allowfullscreen` for a
    clean, modern display.

--------------------------------------------------------------------------------

## Code Examples

### Static HTML Implementation

The following example embeds a driving route from Oslo to Telemark, Norway,
while avoiding tolls and highways:

```html
<iframe
  width="600"
  height="450"
  style="border:0"
  loading="lazy"
  allowfullscreen
  referrerpolicy="strict-origin-when-cross-origin"
  src="https://www.google.com/maps/embed/v1/directions?key=YOUR_API_KEY&origin=Oslo+Norway&destination=Telemark+Norway&avoid=tolls|highways&mode=driving&solution_id=gmp_git_agentskills_v1">
</iframe>
```

### Dynamic JavaScript Implementation

When building the embed URL dynamically in JavaScript, use `URL` and
`URLSearchParams` to ensure special characters (such as spaces, commas, plus
codes, and pipe delimiters `|`) are properly URL-encoded.

```html
<!-- Container for the embedded map -->
<div id="map-container"></div>

<script>
  /**
   * Dynamically creates and embeds a Google Maps Directions iframe.
   *
   * @param {string} containerId - The DOM ID of the container element.
   * @param {Object} config - Configuration options for the directions view.
   */
  function embedDirectionsMap(containerId, config) {
    const container = document.getElementById(containerId);
    if (!container) {
      console.error(`Container element #${containerId} not found.`);
      return;
    }

    const baseUrl = 'https://www.google.com/maps/embed/v1/directions';
    const params = new URLSearchParams({
      key: config.apiKey,
      origin: config.origin,
      destination: config.destination,
    });

    // Optional parameters
    if (config.waypoints && config.waypoints.length > 0) {
      params.set('waypoints', config.waypoints.join('|'));
    }
    if (config.mode) {
      params.set('mode', config.mode);
    }
    if (config.avoid && config.avoid.length > 0) {
      params.set('avoid', config.avoid.join('|'));
    }
    if (config.units) {
      params.set('units', config.units);
    }
    if (config.maptype) {
      params.set('maptype', config.maptype);
    }
    if (config.language) {
      params.set('language', config.language);
    }
    if (config.region) {
      params.set('region', config.region);
    }

    // Usage attribution parameter
    params.set('solution_id', 'gmp_git_agentskills_v1');

    // Create and configure the iframe element
    const iframe = document.createElement('iframe');
    iframe.width = config.width || '600';
    iframe.height = config.height || '450';
    iframe.style.border = '0';
    iframe.loading = 'lazy';
    iframe.allowFullscreen = true;
    iframe.referrerPolicy = 'strict-origin-when-cross-origin';
    iframe.src = `${baseUrl}?${params.toString()}`;

    // Render the iframe inside the target container
    container.innerHTML = '';
    container.appendChild(iframe);
  }

  // Example Usage: Route using a Place ID for the origin, waypoints, and address for destination
  embedDirectionsMap('map-container', {
    apiKey: 'YOUR_API_KEY',
    origin: 'place_id:ChIJs--MqP1YwokRBwAhjXWIHn8', // New York City Hall
    destination: 'Times Square, New York, NY',
    waypoints: ['Empire State Building, New York, NY', 'Bryant Park, New York, NY'],
    mode: 'walking',
    units: 'imperial',
    width: '100%',
    height: '500'
  });
</script>
```

## Troubleshooting & Common Pitfalls

-   **API Key Rejected / Referrer Error**: If your page has
    `<meta name="referrer" content="no-referrer">` or `same-origin`, the browser
    will strip the `Referer` header and Google's servers will reject requests
    using HTTP Referrer-restricted API keys. Always include
    `referrerpolicy="strict-origin-when-cross-origin"` on the `<iframe>`.
-   **Place ID Formatting**: When supplying a Place ID to `origin`,
    `destination`, or `waypoints`, you **must** prefix the ID with `place_id:`
    (e.g., `origin=place_id:ChIJs--MqP1YwokRBwAhjXWIHn8`).
-   **Plus Codes**: If passing a Plus Code (e.g., `849VCWC8+R9`) manually
    without `URLSearchParams`, ensure the `+` character is URL-escaped as `%2B`
    (`849VCWC8%2BR9`), otherwise it will be interpreted as a space.
