( function ( blocks, element, blockEditor, components, i18n ) {
	var el                = element.createElement;
	var __                = i18n.__;
	var InspectorControls = blockEditor.InspectorControls;
	var MediaUpload       = blockEditor.MediaUpload;
	var MediaUploadCheck  = blockEditor.MediaUploadCheck;
	var PanelBody         = components.PanelBody;
	var Button            = components.Button;
	var TextControl       = components.TextControl;
	var ButtonGroup       = components.ButtonGroup;
	var ToggleControl     = components.ToggleControl;

	blocks.registerBlockType( 'athensconservancy/interactive-map', {
		edit: function ( props ) {
			var attributes      = props.attributes;
			var setAttributes   = props.setAttributes;
			var mapImage        = attributes.mapImage;
			var imageWidth      = attributes.imageWidth;
			var imageHeight     = attributes.imageHeight;
			var maxHeight       = attributes.maxHeight;
			var maxHeightUnit   = attributes.maxHeightUnit;
			var showPreserves   = attributes.showPreserves;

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
					el(
						'div',
						{ style: { marginTop: '16px' } },
						el( ToggleControl, {
							label:    __( 'Show Preserves', 'athensconservancy' ),
							checked:  showPreserves,
							onChange: function ( val ) { setAttributes( { showPreserves: val } ); },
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
					),
					el(
						'div',
						{ style: { marginTop: '16px' } },
						el(
							'label',
							{ style: { display: 'block', marginBottom: '8px', fontWeight: 600, fontSize: '11px', textTransform: 'uppercase' } },
							__( 'Max Height', 'athensconservancy' )
						),
						el(
							'div',
							{ style: { display: 'flex', gap: '8px', alignItems: 'flex-end' } },
							el( TextControl, {
								type:        'number',
								value:       maxHeight || '',
								min:         0,
								placeholder: __( 'None', 'athensconservancy' ),
								onChange:    function ( val ) {
									setAttributes( { maxHeight: parseInt( val, 10 ) || 0 } );
								},
								style: { marginBottom: 0 },
							} ),
							el(
								ButtonGroup,
								null,
								el( Button, {
									variant:   maxHeightUnit === 'px' ? 'primary' : 'secondary',
									size:      'small',
									onClick:   function () { setAttributes( { maxHeightUnit: 'px' } ); },
								}, 'px' ),
								el( Button, {
									variant:   maxHeightUnit === 'vh' ? 'primary' : 'secondary',
									size:      'small',
									onClick:   function () { setAttributes( { maxHeightUnit: 'vh' } ); },
								}, 'vh' )
							)
						)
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
