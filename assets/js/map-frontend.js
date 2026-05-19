( function () {
	function initMaps() {
		document.querySelectorAll( '.athcons-map-container' ).forEach( function ( el ) {
			var src    = el.dataset.mapImage;
			var width  = parseInt( el.dataset.imageWidth, 10 );
			var height = parseInt( el.dataset.imageHeight, 10 );

			if ( ! src || ! width || ! height ) {
				return;
			}

			var bounds = [ [ 0, 0 ], [ height, width ] ];

			var map = L.map( el.id, {
				crs:                L.CRS.Simple,
				minZoom:            -4,
				maxZoom:            2,
				zoomSnap:           0.5,
				zoomDelta:          0.5,
				attributionControl: false,
			} );

			L.imageOverlay( src, bounds ).addTo( map );

			// Ensure Leaflet reads the container's rendered dimensions before
			// fitting bounds — prevents off-center placement on zero-width init.
			map.invalidateSize();
			map.fitBounds( bounds );

			// Render preserve pins from inline JSON.
			var dataEl = el.querySelector( '.athcons-map-data' );
			if ( dataEl ) {
				var preserves = JSON.parse( dataEl.textContent || '[]' );

				preserves.forEach( function ( p ) {
					// ACF stores CSS-style coordinates (x from left, y from top).
					// Convert to Leaflet CRS.Simple (y increases upward from bottom).
					var lat = height - p.y;
					var lng = p.x;

					var marker = L.circleMarker( [ lat, lng ], {
						radius:      8,
						color:       '#ffffff',
						weight:      2,
						fillColor:   '#507F24',
						fillOpacity: 0.9,
					} );

					marker.bindTooltip( p.name, {
						permanent:  true,
						direction:  'top',
						offset:     [ 0, -10 ],
						className:  'athcons-map-label',
					} );

					marker.bindPopup(
						'<a href="' + p.url + '">Learn more →</a>'
					);

					marker.addTo( map );

					marker.on( 'popupopen', function () {
						var tooltipEl = marker.getTooltip().getElement();
						if ( tooltipEl ) {
							tooltipEl.classList.add( 'is-active' );
						}
					} );

					marker.on( 'popupclose', function () {
						var tooltipEl = marker.getTooltip().getElement();
						if ( tooltipEl ) {
							tooltipEl.classList.remove( 'is-active' );
						}
					} );
				} );
			}
		} );
	}

	// Use window load so the container has its final painted dimensions.
	window.addEventListener( 'load', initMaps );
} )();
