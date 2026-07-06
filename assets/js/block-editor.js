( ( blocks, element, blockEditor, components, i18n ) => {
	const el                = element.createElement;
	const __                = i18n.__;
	const InspectorControls = blockEditor.InspectorControls;
	const MediaUpload       = blockEditor.MediaUpload;
	const MediaUploadCheck  = blockEditor.MediaUploadCheck;
	const PanelBody         = components.PanelBody;
	const Button            = components.Button;
	const TextControl       = components.TextControl;
	const ButtonGroup       = components.ButtonGroup;
	const ToggleControl     = components.ToggleControl;

	blocks.registerBlockType( 'athensconservancy/interactive-map', {
		edit: ( { attributes: { mapImage, imageWidth, imageHeight, maxHeight, maxHeightUnit, showPreserves, showEasements }, setAttributes } ) => {
			const inspector = el(
				InspectorControls,
				{ key: 'inspector' },
				el(
					PanelBody,
					{ title: __( 'Map Settings', 'athensconservancy' ), initialOpen: true },
					el(
						MediaUploadCheck,
						null,
						el( MediaUpload, {
							onSelect: ( media ) => {
								setAttributes( {
									mapImage:    media.url,
									imageWidth:  media.width  || imageWidth,
									imageHeight: media.height || imageHeight,
								} );
							},
							allowedTypes: [ 'image' ],
							render: ( obj ) => el(
								Button,
								{ onClick: obj.open, variant: 'secondary' },
								mapImage
									? __( 'Change Map Image', 'athensconservancy' )
									: __( 'Select Map Image', 'athensconservancy' )
							),
						} )
					),
					el(
						'div',
						{ style: { marginTop: '16px' } },
						el( ToggleControl, {
							label:    __( 'Show Preserves', 'athensconservancy' ),
							checked:  showPreserves,
							onChange: ( val ) => setAttributes( { showPreserves: val } ),
						} )
					),
					el(
						'div',
						{ style: { marginTop: '8px' } },
						el( ToggleControl, {
							label:    __( 'Show Easements', 'athensconservancy' ),
							checked:  showEasements,
							onChange: ( val ) => setAttributes( { showEasements: val } ),
						} )
					),
					mapImage && el(
						Button,
						{
							onClick:       () => setAttributes( { mapImage: '', imageWidth: 1000, imageHeight: 800 } ),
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
								onChange:    ( val ) => setAttributes( { maxHeight: parseInt( val, 10 ) || 0 } ),
								style:       { marginBottom: 0 },
							} ),
							el(
								ButtonGroup,
								null,
								el( Button, {
									variant: maxHeightUnit === 'px' ? 'primary' : 'secondary',
									size:    'small',
									onClick: () => setAttributes( { maxHeightUnit: 'px' } ),
								}, 'px' ),
								el( Button, {
									variant: maxHeightUnit === 'vh' ? 'primary' : 'secondary',
									size:    'small',
									onClick: () => setAttributes( { maxHeightUnit: 'vh' } ),
								}, 'vh' )
							)
						)
					)
				)
			);

			const preview = el(
				'div',
				{
					key:   'preview',
					style: {
						aspectRatio:    `${imageWidth} / ${imageHeight}`,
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

		save: () => null, // Dynamic block — rendered by PHP.
	} );
} )(
	wp.blocks,
	wp.element,
	wp.blockEditor,
	wp.components,
	wp.i18n
);
