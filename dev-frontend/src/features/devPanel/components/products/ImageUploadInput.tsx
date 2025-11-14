import React from "react";

const ImageUploadInput = React.forwardRef(
    ({ onSelect }: any, ref: any) => (
        <input
            ref={ref}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={onSelect}
        />
    )
);

export default ImageUploadInput;
