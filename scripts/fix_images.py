import os
from PIL import Image

def fix_png(input_path, output_path):
    try:
        with Image.open(input_path) as img:
            # Convert to RGB (removes alpha channel)
            img = img.convert('RGB')
            # Optionally resize if too large (e.g., max 2048x2048)
            max_size = (2048, 2048)
            if img.size[0] > max_size[0] or img.size[1] > max_size[1]:
                img.thumbnail(max_size, Image.Resampling.LANCZOS)
            img.save(output_path, format='PNG', optimize=True)
        return True, None
    except Exception as e:
        return False, str(e)

def process_images(directory):
    targets = [
        'saree3.png', 'saree4.png', 'saree5.png', 'saree6.png', 'logo1.png', 'slidemenu.png', 'saree7.png', 'saree8.png'
    ]
    processed = []
    errors = []
    for fname in targets:
        in_path = os.path.join(directory, fname)
        out_path = os.path.join(directory, fname)
        if os.path.exists(in_path):
            ok, err = fix_png(in_path, out_path)
            if ok:
                processed.append(fname)
            else:
                errors.append((fname, err))
        else:
            errors.append((fname, 'File not found'))
    return processed, errors

if __name__ == "__main__":
    folder = os.path.join(os.path.dirname(__file__), '../assets/images')
    processed, errors = process_images(folder)
    if processed:
        print("Fixed PNGs:")
        for p in processed:
            print(p)
    if errors:
        print("Errors:")
        for fname, err in errors:
            print(f"{fname}: {err}")
    if not processed and not errors:
        print("No target PNG files found.")
