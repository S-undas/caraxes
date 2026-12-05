import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import TextField from "./TextField";
import IconButton from "./IconButton";

function PasswordField({ right, ...props }) {
  const [visible, setVisible] = useState(false);

  return (
    <TextField
      {...props}
      type={visible ? "text" : "password"}
      right={
        <>
          {right}
          <IconButton
            small
            icon={visible ? EyeOff : Eye}
            label={visible ? "Hide password" : "Show password"}
            onClick={() => setVisible((v) => !v)}
          />
        </>
      }
    />
  );
}

export default PasswordField;
