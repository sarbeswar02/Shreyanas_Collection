import os
from PIL import Image

def standardize_png(input_path, output_path):
    try:
        with Image.open(input_path) as img:
            # Convert to RGB, remove alpha channel if present
            if img.mode != 'RGB':
                img = img.convert('RGB')
            # Save as PNG, no interlacing
            img.save(output_path, format='PNG', optimize=True)
        return True, None
    except Exception as e:
        return False, str(e)

def process_images(directory):
    processed = []
    errors = []
    for fname in os.listdir(directory):
        if fname.lower().endswith('.png') and fname in [
            'saree3.png', 'saree4.png', 'saree5.png', 'saree6.png', 'logo1.png', 'slidemenu.png'
        ]:
            in_path = os.path.join(directory, fname)
            out_path = os.path.join(directory, 'fixed_' + fname)
            ok, err = standardize_png(in_path, out_path)
            if ok:
                processed.append(out_path)
            else:
                errors.append((fname, err))
    return processed, errors

if __name__ == "__main__":
    folder = os.path.join(os.path.dirname(__file__), '../assets/images')
    processed, errors = process_images(folder)
    if processed:
        print("Standardized PNGs saved as:")
        for p in processed:
            print(p)
    if errors:
        print("Errors:")
        for fname, err in errors:
            print(f"{fname}: {err}")
    if not processed and not errors:
        print("No target PNG files found.")
