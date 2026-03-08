const campground = JSON.parse(
  document.getElementById("campground-data").textContent,
);

maptilersdk.config.apiKey = window.maptilerApiKey;

const map = new maptilersdk.Map({
  container: "map",
  style: maptilersdk.MapStyle.BRIGHT,
  center: campground.geometry.coordinates,
  zoom: 10,
});
map.addControl(new mapboxgl.NavigationControl());

new maptilersdk.Marker()
  .setLngLat(campground.geometry.coordinates)
  .setPopup(
    new maptilersdk.Popup({ offset: 25 }).setHTML(
      `<h3>${campground.title}</h3><p>${campground.location}</p>`,
    ),
  )
  .addTo(map);
