<?php
/**
 * Plugin Name: Athens Conservancy — Interactive Map
 * Description: Interactive illustrated map block for displaying land preserves.
 * Version:     0.2.0
 * Author:      Ben Weibel
 * Text Domain: athensconservancy
 * Requires WP: 6.4
 * Requires PHP: 8.2
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Fallback CPT registration in case the theme or ACF doesn't register it first.
 * Runs late on init so the theme always gets priority.
 */
function athcons_map_maybe_register_preserve_cpt(): void {
	if ( post_type_exists( 'preserve' ) ) {
		return;
	}

	register_post_type(
		'preserve',
		[
			'labels'       => [
				'name'          => __( 'Preserves', 'athensconservancy' ),
				'singular_name' => __( 'Preserve', 'athensconservancy' ),
				'add_new_item'  => __( 'Add New Preserve', 'athensconservancy' ),
				'edit_item'     => __( 'Edit Preserve', 'athensconservancy' ),
				'view_item'     => __( 'View Preserve', 'athensconservancy' ),
				'search_items'  => __( 'Search Preserves', 'athensconservancy' ),
				'not_found'     => __( 'No preserves found', 'athensconservancy' ),
			],
			'public'            => true,
			'show_in_rest'      => true,
			'menu_icon'         => 'dashicons-cloud',
			'supports'          => [ 'title', 'editor', 'excerpt', 'thumbnail', 'custom-fields' ],
			'has_archive'       => false,
			'rewrite'           => [ 'slug' => 'preserve', 'with_front' => true ],
		]
	);
}
add_action( 'init', 'athcons_map_maybe_register_preserve_cpt', 99 );

/**
 * Register all plugin scripts and styles.
 * Scripts are registered here but only enqueued when the block is used.
 */
function athcons_map_register_assets(): void {
	$leaf_v  = '1.9.4';
	$dir_url = plugin_dir_url( __FILE__ );
	$dir     = plugin_dir_path( __FILE__ );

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
		filemtime( $dir . 'assets/css/map.css' )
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
		filemtime( $dir . 'assets/js/block-editor.js' ),
		true
	);

	wp_register_script(
		'athcons-map-frontend',
		$dir_url . 'assets/js/map-frontend.js',
		[ 'athcons-leaflet' ],
		filemtime( $dir . 'assets/js/map-frontend.js' ),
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
		[ 'render_callback' => 'athcons_map_render_block' ]
	);
}
add_action( 'init', 'athcons_map_block_init' );

/**
 * Warn editors when ACF is inactive and coordinate fields won't appear.
 */
function athcons_map_acf_missing_notice(): void {
	if ( function_exists( 'acf_add_local_field_group' ) ) {
		return;
	}
	$screen = get_current_screen();
	if ( ! $screen || $screen->post_type !== 'preserve' ) {
		return;
	}
	echo '<div class="notice notice-warning"><p>' .
		esc_html__( 'Athens Conservancy Map: Advanced Custom Fields is not active. Map coordinate fields will not appear on this post.', 'athensconservancy' ) .
		'</p></div>';
}
add_action( 'admin_notices', 'athcons_map_acf_missing_notice' );

function athcons_map_register_fields(): void {
	if ( ! function_exists( 'acf_add_local_field_group' ) ) {
		return;
	}

	acf_add_local_field_group( [
		'key'      => 'group_athcons_map_coordinates',
		'title'    => 'Map Coordinates',
		'fields'   => [
			[
				'key'          => 'field_athcons_map_x',
				'label'        => 'Map X',
				'name'         => 'map_x',
				'type'         => 'number',
				'instructions' => 'Pixels from the left edge of the map illustration. Open the image in any editor and hover over the preserve location to find this value.',
				'required'     => 0,
				'min'          => 0,
				'step'         => 1,
			],
			[
				'key'          => 'field_athcons_map_y',
				'label'        => 'Map Y',
				'name'         => 'map_y',
				'type'         => 'number',
				'instructions' => 'Pixels from the top edge of the map illustration.',
				'required'     => 0,
				'min'          => 0,
				'step'         => 1,
			],
		],
		'location' => [
			[
				[
					'param'    => 'post_type',
					'operator' => '==',
					'value'    => 'preserve',
				],
			],
		],
		'position' => 'side',
	] );
}
add_action( 'acf/init', 'athcons_map_register_fields' );

/**
 * Query all published preserves that have both map coordinates set.
 *
 * @return array<int, array{id: int, name: string, url: string, x: float, y: float}>
 */
function athcons_map_get_preserves(): array {
	$posts = get_posts( [
		'post_type'      => 'preserve',
		'posts_per_page' => -1,
		'post_status'    => 'publish',
		'orderby'        => 'title',
		'order'          => 'ASC',
	] );

	$preserves = [];

	foreach ( $posts as $post ) {
		$x = get_field( 'map_x', $post->ID );
		$y = get_field( 'map_y', $post->ID );

		if ( $x === null || $x === '' || $y === null || $y === '' ) {
			continue;
		}

		$preserves[] = [
			'id'        => $post->ID,
			'name'      => $post->post_title,
			'url'       => get_permalink( $post->ID ),
			'x'         => (float) $x,
			'y'         => (float) $y,
			'thumbnail' => get_the_post_thumbnail_url( $post->ID, 'thumbnail' ) ?: '',
			'order'     => count( $preserves ) + 1,
		];
	}

	return $preserves;
}

/**
 * Server-side render callback for the interactive map block.
 *
 * @param array $attributes Block attributes.
 * @return string Block HTML.
 */
function athcons_map_render_block( array $attributes ): string {
	$map_image       = esc_url( $attributes['mapImage'] ?? '' );
	$image_width     = absint( $attributes['imageWidth'] ?? 1000 );
	$image_height    = absint( $attributes['imageHeight'] ?? 800 );
	$initial_zoom    = intval( $attributes['initialZoom'] ?? -2 );
	$max_height      = absint( $attributes['maxHeight'] ?? 0 );
	$max_height_unit = in_array( $attributes['maxHeightUnit'] ?? 'vh', [ 'px', 'vh' ], true )
		? $attributes['maxHeightUnit']
		: 'vh';

	if ( ! $map_image ) {
		return '';
	}

	$unique_id      = 'athcons-map-' . wp_unique_id();
	$show_preserves = $attributes['showPreserves'] ?? true;
	$preserves      = $show_preserves ? athcons_map_get_preserves() : [];
	$preserves_json = wp_json_encode( $preserves );

	$align       = sanitize_html_class( $attributes['align'] ?? '' );
	$align_class = $align ? ' align' . $align : '';

	$inline_style = 'aspect-ratio:' . $image_width . '/' . $image_height . ';';
	if ( $max_height > 0 ) {
		$inline_style .= 'max-height:' . $max_height . $max_height_unit . ';';
	}

	$sidebar = '';
	if ( $show_preserves && ! empty( $preserves ) ) {
		$items = '';
		foreach ( $preserves as $preserve ) {
			$items .= sprintf(
				'<li><a href="%s" data-preserve-id="%d"><span class="athcons-sidebar-number">%d </span>%s</a></li>',
				esc_url( $preserve['url'] ),
				absint( $preserve['id'] ),
				absint( $preserve['order'] ),
				esc_html( $preserve['name'] )
			);
		}
		$sidebar = '<aside class="athcons-map-sidebar"><div class="athcons-map-sidebar__list"><ul>' . $items . '</ul></div></aside>';
	}

	return sprintf(
		'<div class="athcons-map-wrapper%s"><div id="%s" class="athcons-map-container" data-map-image="%s" data-image-width="%d" data-image-height="%d" data-initial-zoom="%d" style="%s"><script type="application/json" class="athcons-map-data">%s</script></div>%s</div>',
		$align_class,
		esc_attr( $unique_id ),
		$map_image,
		$image_width,
		$image_height,
		$initial_zoom,
		esc_attr( $inline_style ),
		$preserves_json,
		$sidebar
	);
}
