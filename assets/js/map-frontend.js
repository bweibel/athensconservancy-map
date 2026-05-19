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
		} );
	}

	// Use window load so the container has its final painted dimensions.
	window.addEventListener( 'load', initMaps );
} )();
