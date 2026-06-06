<?php
/**
 * Runs when the plugin is deleted via the WP admin.
 *
 * Preserve posts are intentionally left in the database — they are site
 * content, not plugin data. Only plugin-specific housekeeping is done here.
 */

if ( ! defined( 'WP_UNINSTALL_PLUGIN' ) ) {
	exit;
}

flush_rewrite_rules();
