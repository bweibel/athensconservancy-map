<?php
/**
 * Plugin Name: Athens Conservancy — Interactive Map
 * Description: Interactive illustrated map block for displaying land preserves.
 * Version:     0.1.0
 * Author:      Ben Weibel
 * Text Domain: athensconservancy
 * Requires WP: 6.4
 * Requires PHP: 8.2
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Register all plugin scripts and styles.
 * Scripts are registered here but only enqueued when the block is used.
 */
function athcons_map_register_assets(): void {
	$ver     = '0.1.0';
	$leaf_v  = '1.9.4';
	$dir_url = plugin_dir_url( __FILE__ );

	wp_register_style(
		'athcons-leaflet',
		$dir_url . 'assets/css/leaflet.min.css',
		[],
		$leaf_v
	);

	wp_register_style(
		'athcons-map',
		$dir_url . 'assets/css/map.css',
		[ 'athcons-leaflet' ],
		$ver
	);

	wp_register_script(
		'athcons-leaflet',
		$dir_url . 'assets/js/leaflet.min.js',
		[],
		$leaf_v,
		true
	);

	wp_register_script(
		'athcons-map-editor',
		$dir_url . 'assets/js/block-editor.js',
		[ 'wp-blocks', 'wp-element', 'wp-block-editor', 'wp-components', 'wp-i18n' ],
		$ver,
		true
	);

	wp_register_script(
		'athcons-map-frontend',
		$dir_url . 'assets/js/map-frontend.js',
		[ 'athcons-leaflet' ],
		$ver,
		true
	);
}
add_action( 'init', 'athcons_map_register_assets' );

/**
 * Register the block type, wiring scripts and render callback.
 */
function athcons_map_block_init(): void {
	register_block_type(
		__DIR__ . '/block.json',
		[
			'editor_script'   => 'athcons-map-editor',
			'view_script'     => 'athcons-map-frontend',
			'style'           => 'athcons-map',
			'render_callback' => 'athcons_map_render_block',
		]
	);
}
add_action( 'init', 'athcons_map_block_init' );

/**
 * Server-side render callback for the interactive map block.
 *
 * @param array $attributes Block attributes.
 * @return string Block HTML.
 */
function athcons_map_render_block( array $attributes ): string {
	$map_image    = esc_url( $attributes['mapImage'] ?? '' );
	$image_width  = absint( $attributes['imageWidth'] ?? 1000 );
	$image_height = absint( $attributes['imageHeight'] ?? 800 );
	$map_height   = absint( $attributes['mapHeight'] ?? 500 );
	$initial_zoom = intval( $attributes['initialZoom'] ?? -2 );

	if ( ! $map_image ) {
		return '';
	}

	$unique_id = 'athcons-map-' . wp_unique_id();

	return sprintf(
		'<div id="%s" class="athcons-map-container" data-map-image="%s" data-image-width="%d" data-image-height="%d" data-initial-zoom="%d" style="height:%dpx"></div>',
		esc_attr( $unique_id ),
		$map_image,
		$image_width,
		$image_height,
		$initial_zoom,
		$map_height
	);
}
