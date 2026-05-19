( function ( blocks, element, blockEditor, components, i18n ) {
	var el               = element.createElement;
	var __               = i18n.__;
	var InspectorControls = blockEditor.InspectorControls;
	var MediaUpload      = blockEditor.MediaUpload;
	var MediaUploadCheck = blockEditor.MediaUploadCheck;
	var PanelBody        = components.PanelBody;
	var Button           = components.Button;
	var TextControl      = components.TextControl;

	blocks.registerBlockType( 'athensconservancy/interactive-map', {
		edit: function ( props ) {
			var attributes  = props.attributes;
			var setAttributes = props.setAttributes;
			var mapImage    = attributes.mapImage;
			var mapHeight   = attributes.mapHeight;

			var inspector = el(
				InspectorControls,
				{ key: 'inspector' },
				el(
					PanelBody,
					{ title: __( 'Map Settings', 'athensconservancy' ), initialOpen: true },
					el(
						MediaUploadCheck,
						null,
						el( MediaUpload, {
							onSelect: function ( media ) {
								setAttributes( {
									mapImage:    media.url,
									imageWidth:  media.width  || attributes.imageWidth,
									imageHeight: media.height || attributes.imageHeight,
								} );
							},
							allowedTypes: [ 'image' ],
							render: function ( obj ) {
								return el(
									Button,
									{ onClick: obj.open, variant: 'secondary' },
									mapImage
										? __( 'Change Map Image', 'athensconservancy' )
										: __( 'Select Map Image', 'athensconservancy' )
								);
							},
						} )
					),
					mapImage && el(
						Button,
						{
							onClick: function () {
								setAttributes( { mapImage: '', imageWidth: 1000, imageHeight: 800 } );
							},
							variant: 'link',
							isDestructive: true,
							style: { marginTop: '8px', display: 'block' },
						},
						__( 'Remove Image', 'athensconservancy' )
					),
					el( TextControl, {
						label: __( 'Map Height (px)', 'athensconservancy' ),
						type:  'number',
						value: mapHeight,
						min:   200,
						onChange: function ( val ) {
							setAttributes( { mapHeight: parseInt( val, 10 ) || 500 } );
						},
					} )
				)
			);

			var preview = el(
				'div',
				{
					key:   'preview',
					style: {
						height:          mapHeight + 'px',
						background:      '#f0ede8',
						display:         'flex',
						alignItems:      'center',
						justifyContent:  'center',
						overflow:        'hidden',
						position:        'relative',
					},
				},
				mapImage
					? el( 'img', {
						src:   mapImage,
						style: { maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' },
						alt:   '',
					  } )
					: el(
						'p',
						{ style: { color: '#555', fontSize: '14px', textAlign: 'center', padding: '0 24px' } },
						__( 'Select a map image in the block settings panel (⚙).', 'athensconservancy' )
					  )
			);

			return [ inspector, preview ];
		},

		save: function () {
			return null; // Dynamic block — rendered by PHP.
		},
	} );
} )(
	wp.blocks,
	wp.element,
	wp.blockEditor,
	wp.components,
	wp.i18n
);
