import React from 'react';
import Paper from '@mui/material/Paper';
import Grid from '@mui/material/Grid2';
import { Alert, FormControl, Snackbar, Stack, Typography } from '@mui/material';
import Slide, { SlideProps } from '@mui/material/Slide';
import Fade from '@mui/material/Fade';
import { TransitionProps } from '@mui/material/transitions';
import { Form, useLoaderData, useNavigate } from 'react-router-dom';

import { useForm } from '../components/form/use-form';
import Input from '../components/controls/Input';
import RadioGroupGenerator from '../components/controls/RadioGroup';
import CheckboxGenerator from '../components/controls/Checkbox';
import ButtonGenerator from '../components/controls/Button';
import { useRouter } from '../routes/hooks/use-router';

import * as service from '../services/customerService';

const initialFieldValues: Customer = {
  id: '',
  name: '',
  firstName: '',
  lastName: '',
  email: '',
  mobile: '',
  phone: '',
  billingAddress: '',
  shippingAddress: '',
  city: '',
  state: '',
  country: '',
  avatarUrl: '',
  hasItemInShoppingCart: false,
  membership: 'standard',
  credit: '',
};

const membershipOptions = [
  { id: 'vip', title: 'vip' },
  { id: 'standard', title: 'standard' },
];

function slideTransition(props: SlideProps) {
  return <Slide {...props} direction="up" />;
}

export default function CustomerForm() {
  const customer = useLoaderData() as Customer | undefined;
  const router = useRouter();
  const navigate = useNavigate();

  const [notice, setNotice] = React.useState<{
    open: boolean;
    Transition: React.ComponentType<
      TransitionProps & {
        children: React.ReactElement<any, any>;
      }
    >;
  }>({
    open: false,
    Transition: Fade,
  });

  const { values, errors, setErrors, handleInputChange, resetForm } = useForm(
    initialFieldValues,
    customer
  );

  const validateOnSubmit = () => {
    const temp: TODO = {};
    temp.firstName = values.firstName ? '' : 'Mandatory Field';
    temp.lastName = values.lastName ? '' : 'Mandatory Field';
    temp.email = /$^|.+@.+..+/.test(values.email) ? '' : 'Email is not Valid';
    temp.mobile = values.mobile ? (values.mobile.length > 9 ? '' : 'Min 10 numbers required') : '';
    temp.city = values.city ? '' : 'Mandatory Field';
    temp.state = values.state ? '' : 'Mandatory Field';
    temp.country = values.country ? '' : 'Mandatory Field';
    temp.membership = values.membership ? '' : 'Mandatory Field';

    setErrors(temp);
    return Object.values(temp).every((x) => x === '');
  };

  const handleSubmit = (e: React.SyntheticEvent) => {
    e.preventDefault();
    if (!validateOnSubmit()) return;

    values.name = `${values.firstName} ${values.lastName}`;
    values.location = `${values.city} ${values.state}`;

    service.addItem(values);
    navigate('/customers', { replace: true });
  };

  const handleUpdate = () => {
    service.updateItem(values);

    setNotice({
      open: true,
      Transition: slideTransition,
    });

    setTimeout(() => {
      navigate('/customers', { replace: true });
    }, 1000);
  };

  const goBack = () => {
    router.back();
  };

  const handleClose = () => {
    setNotice((prev) => ({ ...prev, open: false }));
  };

  const isEditMode = !!customer;

  return (
    <Paper sx={{ px: 5, py: 5 }}>
      <Typography variant="h4" sx={{ mb: { xs: 3, md: 5 } }}>
        Customer Form
      </Typography>

      <Form onSubmit={handleSubmit}>
        <Grid container rowSpacing={2} columnSpacing={4}>
          <Grid size={{ xs: 12, md: 6, lg: 3 }}>
            <FormControl fullWidth>
              <Input
                required
                label="First Name"
                name="firstName"
                value={values.firstName}
                onChange={handleInputChange}
                error={(errors as TODO).firstName}
              />
            </FormControl>
          </Grid>

          <Grid size={{ xs: 12, md: 6, lg: 3 }}>
            <FormControl fullWidth>
              <Input
                required
                label="Last Name"
                name="lastName"
                value={values.lastName}
                onChange={handleInputChange}
                error={(errors as TODO).lastName}
              />
            </FormControl>
          </Grid>

          <Grid size={{ xs: 12, md: 6, lg: 6 }}>
            <FormControl fullWidth>
              <Input
                required
                label="Email"
                name="email"
                type="email"
                value={values.email}
                onChange={handleInputChange}
                error={(errors as TODO).email}
              />
            </FormControl>
          </Grid>

          <Grid size={{ xs: 12, md: 6, lg: 3 }}>
            <FormControl fullWidth>
              <Input
                label="Mobile"
                name="mobile"
                value={values.mobile}
                onChange={handleInputChange}
                error={(errors as TODO).mobile}
              />
            </FormControl>
          </Grid>

          <Grid size={{ xs: 12, md: 6, lg: 3 }}>
            <FormControl fullWidth>
              <Input
                required
                label="City"
                name="city"
                value={values.city}
                onChange={handleInputChange}
                error={(errors as TODO).city}
              />
            </FormControl>
          </Grid>

          <Grid size={{ xs: 12, md: 6, lg: 3 }}>
            <FormControl fullWidth>
              <Input
                required
                label="State"
                name="state"
                value={values.state}
                onChange={handleInputChange}
                error={(errors as TODO).state}
              />
            </FormControl>
          </Grid>

          <Grid size={{ xs: 12, md: 6, lg: 3 }}>
            <FormControl fullWidth>
              <Input
                required
                label="Country"
                name="country"
                value={values.country}
                onChange={handleInputChange}
                error={(errors as TODO).country}
              />
            </FormControl>
          </Grid>

          <Grid size={{ xs: 12, md: 6, lg: 6 }}>
            <FormControl fullWidth>
              <RadioGroupGenerator
                name="membership"
                label="Status"
                value={values.membership}
                onChange={handleInputChange}
                items={membershipOptions}
              />
            </FormControl>
          </Grid>

          <Grid size={{ xs: 12, md: 6, lg: 6 }}>
            <FormControl fullWidth>
              <CheckboxGenerator
                name="hasItemInShoppingCart"
                label="Has item in shopping cart"
                value={values.hasItemInShoppingCart}
                onChange={handleInputChange}
              />
            </FormControl>
          </Grid>
        </Grid>

        <Stack
          direction="row"
          spacing={2}
          sx={{
            justifyContent: 'flex-end',
            alignItems: 'flex-end',
            px: 10,
            pt: 4,
          }}
        >
          {isEditMode ? (
            <ButtonGenerator text="Update" onClick={handleUpdate} />
          ) : (
            <ButtonGenerator text="Submit" type="submit" />
          )}
          {isEditMode ? (
            <ButtonGenerator text="Back" color="default" onClick={goBack} />
          ) : (
            <ButtonGenerator text="Reset" color="default" onClick={resetForm} />
          )}
        </Stack>
      </Form>

      <Snackbar
        open={notice.open}
        TransitionComponent={notice.Transition}
        message="Operation is done successfully"
        key={notice.Transition.name}
        autoHideDuration={1000}
      >
        <Alert onClose={handleClose} severity="success" variant="filled" sx={{ width: '100%' }}>
          Operation is done successfully!
        </Alert>
      </Snackbar>
    </Paper>
  );
}

export function customerLoader({ params }: TODO) {
  const customer = service.getItemById(params.id);
  if (!customer) throw new Response('/not-found', { status: 404 });
  return customer;
}

