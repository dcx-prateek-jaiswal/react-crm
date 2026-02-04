import React from "react";
import { useForm } from "../components/form/use-form";
import Input from "../components/controls/Input";
import RadioGroupGenerator from "../components/controls/RadioGroup";
import * as service from "../services/customerService";
import CheckboxGenerator from "../components/controls/Checkbox";
import ButtonGenerator from "../components/controls/Button";
import { Form, useNavigate, useLoaderData } from "react-router-dom";
import Paper from "@mui/material/Paper";
import Grid from "@mui/material/Grid2";
import { Alert, FormControl, Snackbar, Stack, Typography } from "@mui/material";
import { useRouter } from "../routes/hooks/use-router";
import Slide, { SlideProps } from '@mui/material/Slide';
import Fade from '@mui/material/Fade';
import { TransitionProps } from '@mui/material/transitions';

const initialFieldValues: any = {
    id: "",
    name: "",
    firstName: "",
    lastName: "",
    email: "",
    mobile: "",
    phone: "",
    city: "",
    state: "",
    country: "",
    membership: "",
    hasItemInShoppingCart: false,
    avatarUrl: "",
    billingAddress: "",
    shippingAddress: "",
    credit: ""
};

const radioList = [
    { id: "vip", title: "VIP" },
    { id: "standard", title: "Standard" },
];

function slideTransition(props: SlideProps) {
    return <Slide {...props} direction="up" />;
}

export default function CustomerForm() {
    const customer = useLoaderData();
    const router = useRouter();
    const [notice, setNotice] = React.useState<any>({
        open: false,
        Transition: Fade,
    });
    console.log(` customer => ${customer}`)
    
    const {
        values,
        errors,
        setErrors,
        handleInputChange,
        resetForm,
        currentField
    } = useForm(initialFieldValues, customer);

    const navigate = useNavigate();

    const validateOnSubmit = () => {
        let temp: any = {};
        temp.firstName = values.firstName ? "" : "Mandatory Field";
        temp.lastName = values.lastName ? "" : "Mandatory Field";
        temp.email = /$^|.+@.+..+/.test(values.email) ? "" : "Email is not Valid";
        temp.mobile = values.mobile.length > 9 ? "" : "Min 10 numbers required";
        temp.city = values.city ? "" : "Mandatory Field";
        temp.state = values.state ? "" : "Mandatory Field";
        temp.country = values.country ? "" : "Mandatory Field";
        temp.membership = values.membership ? "" : "Mandatory Field";

        setErrors(temp);
        return Object.values(temp).every((x) => x === "");
    };

    const handleSubmit = (e: React.SyntheticEvent) => {
        e.preventDefault();
        if (validateOnSubmit()) {
            values.name = `${values.firstName} ${values.lastName}`
            values.location = `${values.city} ${values.state}`

            console.log(values)
            service.addItem(values);
            navigate('/customers', { replace: true })
        }
    };

    const handleUpdate = (e: React.SyntheticEvent) => {
        service.updateItem(values);
    
        setNotice({
            open: true,
            Transition: slideTransition
        })
        setTimeout(
            () => { navigate('/customers', { replace: true }) }, 1000)
    };

    const goBack = (e: React.SyntheticEvent) => {
        router.back();
    };

    const handleClose = () => {
        setNotice({
            ...notice,
            open: false,
        });
    };
    
    return (
        <Paper sx={{ px: 5, py: 5 }}>
            <Typography variant="h4" sx={{ mb: { xs: 3, md: 5 } }}>
                Customer Form
            </Typography>
            <Form onSubmit={handleSubmit}>
                <Grid container rowSpacing={2} columnSpacing={4}>
                    <Grid size={{ xs: 12, md: 3, lg: 3 }}>
                        <FormControl fullWidth>
                            <Input required
                                label="First Name"
                                name="firstName"
                                value={values.firstName}
                                onChange={handleInputChange}
                                error={(errors as any).firstName}
                            /> 
                        </FormControl>
                    </Grid>
                    <Grid size={{ xs: 12, md: 3, lg: 3 }}>
                        <FormControl fullWidth>
                            <Input required
                                variant="outlined"
                                label="Last Name"
                                name="lastName"
                                value={values.lastName}
                                onChange={handleInputChange}
                                error={(errors as any).lastName}
                            /> 
                        </FormControl>
                    </Grid>

                    <Grid size={{ xs: 12, md: 6, lg: 3 }}>
                        <FormControl fullWidth>
                            <Input
                                required
                                variant="outlined"
                                label="e-mail"
                                name="email"
                                value={values.email}
                                type="email"
                                onChange={handleInputChange}
                                error={(errors as any).email}
                            /> 
                        </FormControl>
                    </Grid>
                    <Grid size={{ xs: 12, md: 6, lg: 3 }}>
                        <FormControl fullWidth>
                            <Input
                                variant="outlined"
                                label="mobile"
                                name="mobile"
                                value={values.mobile}
                                onChange={handleInputChange}
                                error={(errors as any).mobile}
                            /> 
                        </FormControl>
                    </Grid>
                    <Grid size={{ xs: 12, md: 6, lg: 3 }}>
                        <FormControl fullWidth>
                            <Input required
                                variant="outlined"
                                label="city"
                                name="city"
                                value={values.city}
                                onChange={handleInputChange}
                                error={(errors as any).city}
                            /> 
                        </FormControl>
                    </Grid>
                    <Grid size={{ xs: 12, md: 6, lg: 3 }}>
                        <FormControl fullWidth>
                            <Input required
                                variant="outlined"
                                label="State"
                                name="state"
                                value={values.state}
                                onChange={handleInputChange}
                                error={(errors as any).state}
                            /> 
                        </FormControl>
                    </Grid>
                    <Grid size={{ xs: 12, md: 6, lg: 3 }}>
                        <FormControl fullWidth>
                            <Input required
                                variant="outlined"
                                label="Country"
                                name="country"
                                value={values.country}
                                onChange={handleInputChange}
                                error={(errors as any).country}
                            /> 
                        </FormControl>
                    </Grid>
                    <Grid size={{ xs: 12, md: 6, lg: 3 }}>
                        <FormControl fullWidth>
                            {/* bug: label says "Status" but name is "status", binding to membership */}
                            <RadioGroupGenerator 
                                name="status"  // bug: should be "membership"
                                label="Status"  // bug: should be "Membership"
                                value={values.membership}
                                onChange={handleInputChange}
                                items={radioList}
                            /> 
                        </FormControl>
                    </Grid>
                    
                    <Grid size={{ xs: 12, md: 6, lg: 3 }}>
                        <FormControl fullWidth>
                            <CheckboxGenerator
                                name="hasItemInShoppingCart"
                                label="Has item in shopping cart"
                                value={values.hasItemInShoppingCart}
                                onChange={handleInputChange}
                                options={[]}  // bug: empty options array
                            />
                        </FormControl>
                    </Grid>
                </Grid>
                <Stack
                    direction="row"
                    spacing={2}
                    sx={{
                        justifyContent: "flex-end",
                        alignItems: "flex-end",
                        px: 10
                    }}
                >
                    {/* bug: handleUpdate doesn't prevent default, form will submit */}
                    {customer ? <ButtonGenerator text="Update" onClick={handleUpdate} />
                        : <ButtonGenerator text="Submit" type="submit" />
                    }
                    {customer ? <ButtonGenerator text="Back" color="default" onClick={goBack} />
                        : <ButtonGenerator text="Reset" color="default" onClick={resetForm} />
                    }
                </Stack>
            </Form>
            <Snackbar
                open={notice.open}
                TransitionComponent={notice.Transition}
                message="Operation is done successfully"
                key={notice.Transition.name}
                autoHideDuration={1000}>
                <Alert
                    onClose={handleClose}
                    severity="success"
                    variant="filled"
                    sx={{ width: '100%' }}
                >
                    Operation is done successfully!
                </Alert>
            </Snackbar>

        </Paper>
    );
}

export function customerLoader({ params }: any) {
    const customer = service.getItemById(params.id);
    if (!customer) throw new Response("/not-found", { status: 404 });
    return customer;
}
