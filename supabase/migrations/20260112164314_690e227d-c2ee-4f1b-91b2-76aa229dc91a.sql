-- Create a function to allow new users to set their initial role (only once)
CREATE OR REPLACE FUNCTION public.set_initial_role(_role app_role)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  current_role app_role;
  role_created_at timestamptz;
BEGIN
  -- Get the user's current role and when it was created
  SELECT role, created_at INTO current_role, role_created_at
  FROM public.user_roles
  WHERE user_id = auth.uid();
  
  -- If no role exists, something is wrong
  IF current_role IS NULL THEN
    RAISE EXCEPTION 'No role found for user';
  END IF;
  
  -- Only allow role change if:
  -- 1. Current role is 'client' (the default)
  -- 2. Role was created less than 10 minutes ago (new user)
  IF current_role = 'client' AND role_created_at > (now() - interval '10 minutes') THEN
    UPDATE public.user_roles
    SET role = _role
    WHERE user_id = auth.uid();
    
    RETURN TRUE;
  ELSE
    RETURN FALSE;
  END IF;
END;
$$;