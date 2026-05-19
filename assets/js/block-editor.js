( function ( blocks, element, blockEditor, components, i18n ) {
	var el                = element.createElement;
	var __                = i18n.__;
	var InspectorControls = blockEditor.InspectorControls;
	var MediaUpload       = blockEditor.MediaUpload;
	var MediaUploadCheck  = blockEditor.MediaUploadCheck;
	var PanelBody         = components.PanelBody;
	var Button            = components.Button;

	blocks.registerBlockType( 'athensconservancy/interactive-map', {
		edit: function ( props ) {
			var attributes    = props.attributes;
			var setAttributes = props.setAttributes;
			var mapImage      = attributes.mapImage;
			var imageWidth    = attributes.imageWidth;
			var imageHeight   = attributes.imageHeight;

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
							variant:       'link',
							isDestructive: true,
							style:         { marginTop: '8px', display: 'block' },
						},
						__( 'Remove Image', 'athensconservancy' )
					)
				)
			);

			var aspectRatio = imageWidth && imageHeight
				? ( imageWidth / imageHeight )
				: ( 4 / 3 );

			var preview = el(
				'div',
				{
					key:   'preview',
					style: {
						aspectRatio:    String( imageWidth ) + ' / ' + String( imageHeight ),
						background:     '#f0ede8',
						display:        'flex',
						alignItems:     'center',
						justifyContent: 'center',
						overflow:       'hidden',
					},
				},
				mapImage
					? el( 'img', {
						src:   mapImage,
						style: { width: '100%', height: '100%', objectFit: 'cover' },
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
